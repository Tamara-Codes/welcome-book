import type { IncomingMessage } from 'node:http'
import type { VercelRequest, VercelResponse } from '@vercel/node'
import type Stripe from 'stripe'
import { applyPayment, applyRefund } from '../_lib/payments.js'
import { stripe } from '../_lib/stripe.js'

/* ============================================================================
 *  💳  STRIPE WEBHOOK — puts guides live even if the owner closes the tab
 * ----------------------------------------------------------------------------
 *  Stripe → Developers → Webhooks → endpoint <site>/api/stripe/webhook with:
 *    checkout.session.completed, checkout.session.async_payment_succeeded,
 *    charge.refunded
 *  Its signing secret goes in STRIPE_WEBHOOK_SECRET.
 *
 *  Each paid Checkout session adds one year. Nothing renews automatically;
 *  api/cron/expiry.ts sends reminders and pauses guides whose year ended.
 * ========================================================================== */

/** The signature covers the exact bytes Stripe sent, so Vercel must not parse the body. */
export const config = { api: { bodyParser: false } }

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
      await applyPayment(event.data.object)
    } else if (event.type === 'charge.refunded') {
      await applyRefund(event.data.object)
    }
  } catch (err) {
    console.error('webhook handling failed', event.type, err)
    return res.status(500).json({ error: 'handler_failed' }) // Stripe retries
  }
  return res.status(200).json({ received: true })
}
