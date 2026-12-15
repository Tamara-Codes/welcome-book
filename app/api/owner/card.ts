import type { VercelRequest, VercelResponse } from '@vercel/node'
import { and, eq } from 'drizzle-orm'
import { z } from 'zod'
import { db, schema } from '../_lib/db.js'
import { methodNotAllowed, requireUser } from '../_lib/http.js'
import { notifyAdmin } from '../_lib/notify.js'

/* POST /api/owner/card { id, quantity, delivery } → order free QR fridge
 * magnets (one per apartment) for a live guide. Shows up on /admin; the admin
 * gets a Telegram ping. */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST'])
  const user = await requireUser(req, res)
  if (!user) return
  const parsed = z.object({ id: z.string().uuid(), quantity: z.number().int().min(1).max(30), delivery: z.string().trim().min(5).max(500) }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'invalid' })

  const mine = and(eq(schema.property.id, parsed.data.id), eq(schema.property.ownerId, user.id))
  const [row] = await db.select().from(schema.property).where(mine).limit(1)
  if (!row) return res.status(404).json({ error: 'not_found' })
  if (row.status !== 'live') return res.status(409).json({ error: 'not_live' })

  await db
    .update(schema.property)
    .set({ cardStatus: 'requested', cardQuantity: parsed.data.quantity, cardDelivery: parsed.data.delivery, updatedAt: new Date() })
    .where(mine)
  await notifyAdmin(`🧲 ${parsed.data.quantity} QR magnet(s) ordered for /${row.slug}:\n${parsed.data.delivery}`)
  return res.status(200).json({ cardStatus: 'requested', cardQuantity: parsed.data.quantity, cardDelivery: parsed.data.delivery })
}
