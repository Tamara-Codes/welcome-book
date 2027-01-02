import type { VercelRequest, VercelResponse } from '@vercel/node'
import { desc, eq } from 'drizzle-orm'
import { z } from 'zod'
import { db, schema } from '../_lib/db.js'
import { goLive, pause } from '../_lib/golive.js'
import { getSession, isAdminEmail, methodNotAllowed } from '../_lib/http.js'

/* ============================================================================
 *  🛠️  ADMIN — ADMIN_EMAILS only
 *  GET  /api/admin/properties → every owner guide with owner + payment + card
 *  POST /api/admin/properties { id, action, … }
 *       action: 'golive' (by hand, with a note — e.g. bank transfer),
 *               'pause', 'card' (magnet order status: ordered | sent | none)
 * ========================================================================== */

const Action = z.discriminatedUnion('action', [
  z.object({ id: z.string().uuid(), action: z.literal('golive'), note: z.string().trim().max(300).default(''), months: z.number().int().min(1).max(36).default(12) }),
  z.object({ id: z.string().uuid(), action: z.literal('pause') }),
  z.object({ id: z.string().uuid(), action: z.literal('card'), cardStatus: z.enum(['none', 'requested', 'ordered', 'sent']) }),
])

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const session = await getSession(req)
  if (!session) return res.status(401).json({ error: 'not_signed_in' })
  if (!isAdminEmail(session.user.email)) return res.status(403).json({ error: 'forbidden' })

  if (req.method === 'GET') {
    const rows = await db
      .select({
        id: schema.property.id,
        slug: schema.property.slug,
        status: schema.property.status,
        subStatus: schema.property.subStatus,
        paidUntil: schema.property.paidUntil,
        paymentNote: schema.property.paymentNote,
        cardStatus: schema.property.cardStatus,
        cardQuantity: schema.property.cardQuantity,
        cardDelivery: schema.property.cardDelivery,
        createdAt: schema.property.createdAt,
        publishedAt: schema.property.publishedAt,
        data: schema.property.data,
        ownerName: schema.user.name,
        ownerEmail: schema.user.email,
        ownerTemporary: schema.user.isAnonymous,
      })
      .from(schema.property)
      .innerJoin(schema.user, eq(schema.user.id, schema.property.ownerId))
      .orderBy(desc(schema.property.createdAt))
    return res.status(200).json({
      properties: rows.map(({ data, ...r }) => ({
        ...r,
        name: (data as { property?: { name?: string } }).property?.name ?? r.slug,
        island: (data as { island?: string }).island ?? '',
      })),
    })
  }

  if (req.method === 'POST') {
    const parsed = Action.safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ error: 'invalid' })
    const input = parsed.data
    const [row] = await db.select().from(schema.property).where(eq(schema.property.id, input.id)).limit(1)
    if (!row) return res.status(404).json({ error: 'not_found' })

    if (input.action === 'golive') {
      const until = new Date()
      until.setMonth(until.getMonth() + input.months)
      await goLive(row, {
        paymentNote: input.note || 'Activated by hand',
        subStatus: row.subStatus === 'paid' ? 'paid' : 'manual',
        paidUntil: row.paidUntil && row.paidUntil > until ? row.paidUntil : until,
        reminderSent: null,
      })
    } else if (input.action === 'pause') {
      await pause(row)
    } else {
      await db.update(schema.property).set({ cardStatus: input.cardStatus, updatedAt: new Date() }).where(eq(schema.property.id, row.id))
    }
    return res.status(200).json({ ok: true })
  }

  return methodNotAllowed(res, ['GET', 'POST'])
}
