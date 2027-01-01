import type { VercelRequest, VercelResponse } from '@vercel/node'
import { and, eq } from 'drizzle-orm'
import { z } from 'zod'
import { db, schema } from '../_lib/db.js'
import { methodNotAllowed, requireUser } from '../_lib/http.js'
import { applyPayment } from '../_lib/payments.js'
import { stripe } from '../_lib/stripe.js'

/* POST /api/owner/confirm { id, sessionId } — called when the owner returns
 * from Stripe. Asks Stripe whether that session is paid and, if so, puts the
 * guide live without waiting for the webhook. */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST'])
  const user = await requireUser(req, res)
  if (!user) return
  const parsed = z.object({ id: z.string().uuid(), sessionId: z.string().regex(/^cs_\w+$/).max(200) }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'invalid' })
  const { id, sessionId } = parsed.data

  const [row] = await db
    .select({ id: schema.property.id })
    .from(schema.property)
    .where(and(eq(schema.property.id, id), eq(schema.property.ownerId, user.id)))
    .limit(1)
  if (!row) return res.status(404).json({ error: 'not_found' })

  try {
    const session = await stripe().checkout.sessions.retrieve(sessionId)
    if (session.metadata?.propertyId !== id) return res.status(404).json({ error: 'not_found' })
    await applyPayment(session)
    return res.status(200).json({ paid: session.payment_status === 'paid' })
  } catch (err) {
    console.error('confirming payment failed', id, err)
    return res.status(502).json({ error: 'confirm_failed' })
  }
}
