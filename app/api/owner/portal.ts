import type { VercelRequest, VercelResponse } from '@vercel/node'
import { and, eq } from 'drizzle-orm'
import { z } from 'zod'
import { db, schema } from '../_lib/db.js'
import { methodNotAllowed, requireUser } from '../_lib/http.js'
import { originOf, stripe } from '../_lib/stripe.js'

/* POST /api/owner/portal { id } → { url } of Stripe's Customer Portal
 * (change card, download invoices, cancel). */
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
  if (!row?.stripeCustomerId) return res.status(404).json({ error: 'no_subscription' })

  const session = await stripe().billingPortal.sessions.create({
    customer: row.stripeCustomerId,
    return_url: `${originOf(req.headers)}/app/guide/${row.id}`,
  })
  return res.status(200).json({ url: session.url })
}
