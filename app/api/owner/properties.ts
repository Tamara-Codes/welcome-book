import type { VercelRequest, VercelResponse } from '@vercel/node'
import { desc, eq } from 'drizzle-orm'
import { z } from 'zod'
import { db, schema } from '../_lib/db.js'
import { methodNotAllowed, requireUser } from '../_lib/http.js'
import { TOWNS } from '../_lib/registry.js'
import { checkSlugRules } from '../_lib/slugs.js'
import { toClient } from '../_lib/clientRow.js'
import { starterProperty } from '../_lib/starter.js'

/* GET  /api/owner/properties  → the signed-in owner's guides
 * POST /api/owner/properties  { name, island, slug } → create a draft guide */

const CreateBody = z.object({
  name: z.string().trim().min(2).max(80),
  island: z.string().refine((id) => TOWNS.some((t) => t.id === id), 'unknown town'),
  slug: z.string().trim().toLowerCase(),
  /** How many apartments the property has (one free magnet each). */
  apartments: z.number().int().min(1).max(30).default(1),
})

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const user = await requireUser(req, res)
  if (!user) return

  if (req.method === 'GET') {
    const rows = await db
      .select({
        id: schema.property.id,
        slug: schema.property.slug,
        status: schema.property.status,
        subStatus: schema.property.subStatus,
        paidUntil: schema.property.paidUntil,
        data: schema.property.data,
        updatedAt: schema.property.updatedAt,
      })
      .from(schema.property)
      .where(eq(schema.property.ownerId, user.id))
      .orderBy(desc(schema.property.createdAt))
    return res.status(200).json({ properties: rows })
  }

  if (req.method === 'POST') {
    const parsed = CreateBody.safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ error: 'invalid', issues: parsed.error.issues })
    const { name, island, slug, apartments } = parsed.data

    // Only the cheap checks here: the unique index catches a taken address on insert.
    const check = checkSlugRules(slug)
    if (check.ok === false) return res.status(409).json({ error: `slug_${check.reason}` })

    const data = starterProperty({ name, island, hostName: user.isAnonymous ? '' : user.name, hostEmail: user.isAnonymous ? '' : user.email })
    try {
      const [row] = await db
        .insert(schema.property)
        .values({ ownerId: user.id, slug, data, cardQuantity: apartments })
        .returning()
      return res.status(201).json(toClient(row))
    } catch {
      // Unique violation from a race on the same slug.
      return res.status(409).json({ error: 'slug_taken' })
    }
  }

  return methodNotAllowed(res, ['GET', 'POST'])
}
