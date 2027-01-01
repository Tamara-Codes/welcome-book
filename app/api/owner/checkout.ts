import type { VercelRequest, VercelResponse } from '@vercel/node'
import { and, eq } from 'drizzle-orm'
import Stripe from 'stripe'
import { z } from 'zod'
import { db, schema } from '../_lib/db.js'
import { methodNotAllowed, requireUser } from '../_lib/http.js'
import { canPay, originOf, paymentsEnabled, stripe, yearLineItem } from '../_lib/stripe.js'

/* POST /api/owner/checkout { id } → { url } of a Stripe Checkout page for
 * one year (one-time payment). The webhook or api/owner/confirm.ts adds the
 * year and puts the guide live once payment succeeds. Allowed for unpaid guides and in the
 * last RENEW_WINDOW_DAYS of a paid year. */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST'])
  const user = await requireUser(req, res)
  if (!user) return
  const parsed = z.object({ id: z.string().uuid() }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'invalid' })

  const [row] = await db
    .select()
    .from(schema.property)
    .where(and(eq(schema.property.id, parsed.data.id), eq(schema.property.ownerId, user.id)))
    .limit(1)
  if (!row) return res.status(404).json({ error: 'not_found' })
  if (user.isAnonymous) return res.status(403).json({ error: 'account_required' })
  if (!paymentsEnabled()) return res.status(503).json({ error: 'payments_disabled' })
  if (!canPay(row.paidUntil)) return res.status(409).json({ error: 'already_paid' })

  const origin = originOf(req.headers)
  const back = `${origin}/app/guide/${row.id}`
  const params: Stripe.Checkout.SessionCreateParams = {
    mode: 'payment',
    line_items: [yearLineItem()],
    // Card only. Link has its own switch; Apple Pay and Google Pay count as card and are
    // turned off in Stripe → Settings → Payment methods.
    allowed_payment_method_types: ['card'],
    wallet_options: { link: { display: 'never' } },
    client_reference_id: row.id,
    metadata: { propertyId: row.id, slug: row.slug },
    payment_intent_data: { metadata: { propertyId: row.id, slug: row.slug } },
    // A receipt/invoice for the owner's records (seller is outside the VAT system: no tax).
    invoice_creation: { enabled: true, invoice_data: { metadata: { propertyId: row.id, slug: row.slug } } },
    allow_promotion_codes: true,
    billing_address_collection: 'required',
    tax_id_collection: { enabled: true },
    locale: 'auto',
    success_url: `${back}?paid=1&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: back,
  }
  const asNew = () => stripe().checkout.sessions.create({ ...params, customer_email: user.email, customer_creation: 'always' })
  let session: Stripe.Checkout.Session
  if (row.stripeCustomerId) {
    try {
      // Stripe requires customer_update.name when tax IDs are collected for a returning customer.
      session = await stripe().checkout.sessions.create({
        ...params,
        customer: row.stripeCustomerId,
        customer_update: { name: 'auto', address: 'auto' },
      })
    } catch (err) {
      // Customer deleted, or created with the test keys: start a new one.
      if (!(err instanceof Stripe.errors.StripeInvalidRequestError && err.code === 'resource_missing')) throw err
      session = await asNew()
    }
  } else {
    session = await asNew()
  }
  return res.status(200).json({ url: session.url })
}
