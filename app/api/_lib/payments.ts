import { and, eq, sql } from 'drizzle-orm'
import type Stripe from 'stripe'
import { db, schema } from './db.js'
import { goLive, pause } from './golive.js'
import { notifyAdmin } from './notify.js'
import { stripe } from './stripe.js'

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
 *
 *  Every session ever applied stays in payment_ids, so an old one can never
 *  be used again. A full refund takes its year back (applyRefund).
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
      paymentIds: sql`array_append(${p.paymentIds}, ${session.id}::text)`,
      ...(customer ? { stripeCustomerId: customer } : {}),
      subStatus: sql`case when ${p.status} = 'live' then 'paid' else 'publishing' end`,
      paidUntil: sql`greatest(coalesce(${p.paidUntil}, now()), now()) + interval '1 year'`,
      reminderSent: null,
      updatedAt: new Date(),
    })
    .where(and(eq(p.id, propertyId), sql`not (${session.id}::text = any(${p.paymentIds}))`))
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

/** A full refund takes back the year that payment bought. If no paid time is left, the guide goes offline. */
export async function applyRefund(charge: Stripe.Charge): Promise<void> {
  const intent = typeof charge.payment_intent === 'string' ? charge.payment_intent : charge.payment_intent?.id
  if (!charge.refunded || !intent) return // partial refund: nothing changes
  const session = (await stripe().checkout.sessions.list({ payment_intent: intent, limit: 1 })).data[0]
  const propertyId = session?.metadata?.propertyId
  if (!propertyId) return // not a guide payment

  const p = schema.property
  const mark = `refund:${session.id}`
  // If the payment itself was never applied, both ids are stored so that it never will be.
  const applied = sql`${session.id}::text = any(${p.paymentIds})`
  const until = sql`case when ${applied} then ${p.paidUntil} - interval '1 year' else ${p.paidUntil} end`
  const [claimed] = await db
    .update(p)
    .set({
      paymentIds: sql`${p.paymentIds} || array[${session.id}, ${mark}]::text[]`,
      paidUntil: until,
      subStatus: sql`case when ${applied} and ${until} <= now() then 'refunded' else ${p.subStatus} end`,
      // Magnets not ordered from the printer yet: drop the order (it returns if the owner pays again).
      cardStatus: sql`case when ${applied} and ${until} <= now() and ${p.cardStatus} = 'requested' then 'none' else ${p.cardStatus} end`,
      updatedAt: new Date(),
    })
    .where(and(eq(p.id, propertyId), sql`not (${mark}::text = any(${p.paymentIds}))`))
    .returning()

  // On a retry the year is already taken back; only the pausing may be left to do.
  const row = claimed ?? (await db.select().from(p).where(eq(p.id, propertyId)).limit(1))[0]
  if (!row) return
  const offline = row.subStatus === 'refunded'
  if (offline && row.status === 'live') await pause(row)
  if (claimed) await notifyAdmin(`↩️ Payment refunded for /${row.slug}: ${offline ? 'guide is offline' : 'one year taken back, guide stays live'}`)
}
