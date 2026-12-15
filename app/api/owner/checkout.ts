import type { VercelRequest, VercelResponse } from '@vercel/node'
import { and, eq } from 'drizzle-orm'
import { z } from 'zod'
import { db, schema } from '../_lib/db.js'
import { methodNotAllowed, requireUser } from '../_lib/http.js'
import { canPay, originOf, paymentsEnabled, priceId, stripe } from '../_lib/stripe.js'

/* POST /api/owner/checkout { id } → { url } of a Stripe Checkout page for
 * one year (one-time STRIPE_PRICE_ID). The webhook adds the year and puts
 * the guide live once payment succeeds. Allowed for unpaid guides and in the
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
  const session = await stripe().checkout.sessions.create({
    mode: 'payment',
    line_items: [{ price: priceId(), quantity: 1 }],
    client_reference_id: row.id,
    metadata: { propertyId: row.id, slug: row.slug },
    payment_intent_data: { metadata: { propertyId: row.id, slug: row.slug } },
    // A receipt/invoice for the owner's records (seller is outside the VAT system: no tax).
    invoice_creation: { enabled: true, invoice_data: { metadata: { propertyId: row.id, slug: row.slug } } },
    ...(row.stripeCustomerId ? { customer: row.stripeCustomerId } : { customer_email: user.email, customer_creation: 'always' as const }),
    allow_promotion_codes: true,
    billing_address_collection: 'required',
    tax_id_collection: { enabled: true },
    locale: 'auto',
    success_url: `${back}?paid=1`,
    cancel_url: back,
  })
  return res.status(200).json({ url: session.url })
}
