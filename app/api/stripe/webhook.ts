import type { IncomingMessage } from 'node:http'
import type { VercelRequest, VercelResponse } from '@vercel/node'
import { eq } from 'drizzle-orm'
import type Stripe from 'stripe'
import { db, schema } from '../_lib/db.js'
import { goLive, pause } from '../_lib/golive.js'
import { keepsGuideLive, periodEnd, stripe } from '../_lib/stripe.js'

/* ============================================================================
 *  💳  STRIPE WEBHOOK — the only thing that turns payments into live guides
 * ----------------------------------------------------------------------------
 *  Stripe → Developers → Webhooks → endpoint <site>/api/stripe/webhook with:
 *    checkout.session.completed, customer.subscription.updated,
 *    customer.subscription.deleted
 *  Its signing secret goes in STRIPE_WEBHOOK_SECRET.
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
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object
      const propertyId = session.metadata?.propertyId ?? session.client_reference_id
      if (propertyId && session.subscription) {
        const sub = await stripe().subscriptions.retrieve(String(session.subscription))
        await applySubscription(propertyId, sub)
      }
    } else if (event.type === 'customer.subscription.updated' || event.type === 'customer.subscription.deleted') {
      const sub = event.data.object
      const propertyId = sub.metadata?.propertyId
      if (propertyId) await applySubscription(propertyId, sub)
    }
  } catch (err) {
    console.error('webhook handling failed', event.type, err)
    return res.status(500).json({ error: 'handler_failed' }) // Stripe retries
  }
  return res.status(200).json({ received: true })
}

/** Make the guide match its subscription: live while paid, paused otherwise. */
async function applySubscription(propertyId: string, sub: Stripe.Subscription) {
  const [row] = await db.select().from(schema.property).where(eq(schema.property.id, propertyId)).limit(1)
  if (!row) return
  // An old, replaced subscription ending must not pause a guide paid by a newer one.
  if (row.stripeSubscriptionId && row.stripeSubscriptionId !== sub.id && !keepsGuideLive(sub.status)) return
  const fields = {
    stripeCustomerId: typeof sub.customer === 'string' ? sub.customer : sub.customer.id,
    stripeSubscriptionId: sub.id,
    subStatus: sub.status,
    paidUntil: periodEnd(sub),
  }
  if (keepsGuideLive(sub.status)) {
    if (row.status !== 'live') await goLive(row, fields)
    else await db.update(schema.property).set({ ...fields, updatedAt: new Date() }).where(eq(schema.property.id, row.id))
  } else if (row.status === 'live') {
    await pause(row, fields)
  } else {
    await db.update(schema.property).set({ ...fields, updatedAt: new Date() }).where(eq(schema.property.id, row.id))
  }
}
