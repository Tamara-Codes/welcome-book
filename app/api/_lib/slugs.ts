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

/** Format and reserved-name rules only (no database). */
export function checkSlugRules(slug: string): SlugCheck {
  if (!isValidSlug(slug)) return { ok: false, reason: 'invalid' }
  if (RESERVED_SLUGS.includes(slug) || BUNDLED_SLUGS.includes(slug)) return { ok: false, reason: 'taken' }
  return { ok: true }
}

export async function checkSlug(slug: string): Promise<SlugCheck> {
  const rules = checkSlugRules(slug)
  if (rules.ok === false) return rules
  const rows = await db.select({ id: schema.property.id }).from(schema.property).where(eq(schema.property.slug, slug)).limit(1)
  return rows.length ? { ok: false, reason: 'taken' } : { ok: true }
}

/** The first free address like `base`, `base-2`, `base-3`… (for when a name is already taken). */
export async function suggestSlug(base: string): Promise<string | null> {
  for (let n = 2; n <= 60; n++) {
    const suffix = `-${n}`
    const candidate = `${base.slice(0, 40 - suffix.length).replace(/-+$/g, '')}${suffix}`
    if ((await checkSlug(candidate)).ok) return candidate
  }
  return null
}
