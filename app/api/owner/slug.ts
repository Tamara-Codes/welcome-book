import type { VercelRequest, VercelResponse } from '@vercel/node'
import { requireUser } from '../_lib/http.js'
import { checkSlug, slugify } from '../_lib/slugs.js'

/* GET /api/owner/slug?slug=apartmani-ana  → { slug, ok, reason? }
 * GET /api/owner/slug?name=Apartmani Ana  → suggests a slug from a name */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!(await requireUser(req, res))) return
  const raw = String(req.query.slug ?? '') || slugify(String(req.query.name ?? ''))
  const slug = raw.trim().toLowerCase()
  const check = await checkSlug(slug)
  return res.status(200).json({ slug, ...check })
}
