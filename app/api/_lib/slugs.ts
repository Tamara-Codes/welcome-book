import { eq } from 'drizzle-orm'
import { db, schema } from './db.js'
import { BUNDLED_SLUGS } from './registry.js'

/** Paths the app itself uses — never available as a guide address. */
export const RESERVED_SLUGS = [
  'app', 'admin', 'api', 'pick', 'login', 'signup', 'settings', 'pricing', 'demo',
  'help', 'terms', 'privacy', 'privatnost', 'uvjeti', 'kontakt', 'assets', 'guides', 'static', 'www', 'blog',
]

export type SlugCheck = { ok: true } | { ok: false; reason: 'invalid' | 'taken' }

export function slugify(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
    .replace(/-+$/g, '')
}

export function isValidSlug(slug: string): boolean {
  return slug.length >= 3 && slug.length <= 40 && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)
}

export async function checkSlug(slug: string): Promise<SlugCheck> {
  if (!isValidSlug(slug)) return { ok: false, reason: 'invalid' }
  if (RESERVED_SLUGS.includes(slug) || BUNDLED_SLUGS.includes(slug)) return { ok: false, reason: 'taken' }
  const rows = await db.select({ id: schema.property.id }).from(schema.property).where(eq(schema.property.slug, slug)).limit(1)
  return rows.length ? { ok: false, reason: 'taken' } : { ok: true }
}
