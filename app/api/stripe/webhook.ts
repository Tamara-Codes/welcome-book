import type { IncomingMessage } from 'node:http'
import type { VercelRequest, VercelResponse } from '@vercel/node'
import { and, eq, isNull, ne, or } from 'drizzle-orm'
import type Stripe from 'stripe'
import { db, schema } from '../_lib/db.js'
import { goLive } from '../_lib/golive.js'
import { addYear, stripe } from '../_lib/stripe.js'

/* ============================================================================
 *  💳  STRIPE WEBHOOK — the only thing that turns payments into live guides
 * ----------------------------------------------------------------------------
 *  Stripe → Developers → Webhooks → endpoint <site>/api/stripe/webhook with:
 *    checkout.session.completed, checkout.session.async_payment_succeeded
 *  Its signing secret goes in STRIPE_WEBHOOK_SECRET.
 *
 *  Each paid Checkout session adds one year. Nothing renews automatically;
 *  api/cron/expiry.ts sends reminders and pauses guides whose year ended.
 * ========================================================================== */

async function rawBody(req: IncomingMessage): Promise<Buffer> {
  const chunks: Buffer[] = []
  for await (const chunk of req) chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk)
  return Buffer.concat(chunks)
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).end()
  const secret = process.env.STRIPE_WEBHOOK_SECRET
  if (!secret) return res.status(500).json({ error: 'STRIPE_WEBHOOK_SECRET is not set' })

  let event: Stripe.Event
  try {
    event = stripe().webhooks.constructEvent(await rawBody(req), String(req.headers['stripe-signature'] ?? ''), secret)
  } catch {
    return res.status(400).json({ error: 'bad_signature' })
  }

  try {
    if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
      const session = event.data.object
      const propertyId = session.metadata?.propertyId ?? session.client_reference_id
      if (propertyId && session.mode === 'payment' && session.payment_status === 'paid') await applyPayment(propertyId, session)
    }
  } catch (err) {
    console.error('webhook handling failed', event.type, err)
    return res.status(500).json({ error: 'handler_failed' }) // Stripe retries
  }
  return res.status(200).json({ received: true })
}

/** Add one year for a paid session (once per session) and make sure the guide is live. */
async function applyPayment(propertyId: string, session: Stripe.Checkout.Session) {
  // Claim the session atomically: a retried or duplicate event finds nothing to update.
  const [row] = await db
    .update(schema.property)
    .set({ lastPaymentId: session.id })
    .where(
      and(
        eq(schema.property.id, propertyId),
        or(isNull(schema.property.lastPaymentId), ne(schema.property.lastPaymentId, session.id)),
      ),
    )
    .returning()
  if (!row) return

  const customer = typeof session.customer === 'string' ? session.customer : session.customer?.id
  const fields = {
    ...(customer ? { stripeCustomerId: customer } : {}),
    subStatus: 'paid',
    paidUntil: addYear(row.paidUntil),
    reminderSent: null,
  }
  if (row.status !== 'live') await goLive(row, fields)
  else await db.update(schema.property).set({ ...fields, updatedAt: new Date() }).where(eq(schema.property.id, row.id))
}
