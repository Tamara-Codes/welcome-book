import type { VercelRequest, VercelResponse } from '@vercel/node'
import { and, eq } from 'drizzle-orm'
import { z } from 'zod'
import { db, schema } from '../_lib/db.js'
import { toClient } from '../_lib/clientRow.js'
import { methodNotAllowed, requireUser } from '../_lib/http.js'
import { LANGS } from '../_lib/languages.js'
import { PropertyInput } from '../_lib/propertySchema.js'
import { publishGuide } from '../_lib/publish.js'
import { fillTranslations, isFullyTranslated } from '../_lib/translate.js'

/* GET /api/owner/property?id=…  → one of the owner's guides
 * PUT /api/owner/property?id=…  { data, sourceLang } → save (auto-translates;
 *     republishes the public file if the guide is live) */

const SaveBody = z.object({
  data: PropertyInput,
  sourceLang: z.enum(LANGS),
  /** Apartments (= free magnets) and the BOX NOW locker to deliver them to. */
  apartments: z.number().int().min(1).max(30).optional(),
  boxNow: z.string().trim().max(200).optional(),
})

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const user = await requireUser(req, res)
  if (!user) return
  const id = String(req.query.id ?? '')
  if (!z.string().uuid().safeParse(id).success) return res.status(404).json({ error: 'not_found' })

  const mine = and(eq(schema.property.id, id), eq(schema.property.ownerId, user.id))
  const [row] = await db.select().from(schema.property).where(mine).limit(1)
  if (!row) return res.status(404).json({ error: 'not_found' })

  if (req.method === 'GET') return res.status(200).json(toClient(row))

  if (req.method === 'PUT') {
    const parsed = SaveBody.safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ error: 'invalid', issues: parsed.error.issues.slice(0, 10) })
    const { data, sourceLang, apartments, boxNow } = parsed.data

    let translationPending = false
    try {
      await fillTranslations(data, sourceLang)
    } catch (err) {
      console.error('translation failed', err)
      translationPending = true
    }

    const [saved] = await db
      .update(schema.property)
      .set({
        data,
        sourceLang,
        updatedAt: new Date(),
        // Magnet details can change until the order has been placed.
        ...(row.cardStatus === 'none' && apartments !== undefined ? { cardQuantity: apartments } : {}),
        ...(row.cardStatus === 'none' && boxNow !== undefined ? { cardDelivery: boxNow || null } : {}),
      })
      .where(mine)
      .returning()

    // A live guide updates for guests right away — but only with complete translations.
    let published = false
    if (saved.status === 'live' && isFullyTranslated(data)) {
      await publishGuide(saved.slug, data)
      await db.update(schema.property).set({ publishedAt: new Date() }).where(mine)
      published = true
    }
    return res.status(200).json({ ...toClient(saved), translationPending, published })
  }

  return methodNotAllowed(res, ['GET', 'PUT'])
}
