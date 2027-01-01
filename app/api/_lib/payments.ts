import { and, eq, sql } from 'drizzle-orm'
import type Stripe from 'stripe'
import { db, schema } from './db.js'
import { goLive } from './golive.js'
import { notifyAdmin } from './notify.js'

/* ============================================================================
 *  💳  APPLY A PAYMENT — turns a paid Checkout session into a live guide
 * ----------------------------------------------------------------------------
 *  Called from two places, whichever comes first: the Stripe webhook, and
 *  api/owner/confirm.ts when the owner returns from Stripe. Safe to call any
 *  number of times for the same session, also at the same moment.
 *
 *  The year is recorded first, in one atomic update (sub_status
 *  'publishing'), then the guide is published ('paid'). If publishing fails,
 *  this throws and the next call only retries the publishing.
 * ========================================================================== */
export async function applyPayment(session: Stripe.Checkout.Session): Promise<void> {
  const propertyId = session.metadata?.propertyId
  if (!propertyId || session.mode !== 'payment' || session.payment_status !== 'paid') return

  const p = schema.property
  const customer = typeof session.customer === 'string' ? session.customer : session.customer?.id
  const [claimed] = await db
    .update(p)
    .set({
      lastPaymentId: session.id,
      ...(customer ? { stripeCustomerId: customer } : {}),
      subStatus: sql`case when ${p.status} = 'live' then 'paid' else 'publishing' end`,
      paidUntil: sql`greatest(coalesce(${p.paidUntil}, now()), now()) + interval '1 year'`,
      reminderSent: null,
      updatedAt: new Date(),
    })
    .where(and(eq(p.id, propertyId), sql`${p.lastPaymentId} is distinct from ${session.id}`))
    .returning()

  // Already recorded: only continue if publishing has not finished yet.
  const row = claimed ?? (await db.select().from(p).where(and(eq(p.id, propertyId), eq(p.lastPaymentId, session.id))).limit(1))[0]
  if (!row) {
    console.error('payment for an unknown guide', propertyId, session.id)
    return
  }
  if (row.subStatus !== 'publishing') return

  try {
    await goLive(row, { subStatus: 'paid' })
  } catch (err) {
    if (claimed) await notifyAdmin(`⚠️ Paid, but publishing failed (will be retried): /${row.slug}`).catch(() => {})
    throw err
  }
}
