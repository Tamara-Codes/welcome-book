import type { Property } from './data/content'
import { GUIDE_DATA_URL } from './product'

/* ============================================================================
 *  ☁️  PUBLISHED GUIDES — loaded from a cached file, never from the database
 * ----------------------------------------------------------------------------
 *  When an owner's guide is live, the owner app writes ONE public JSON file per
 *  guide to Vercel Blob:  <GUIDE_DATA_URL>/guides/<slug>.json
 *
 *  Guests' browsers fetch that file from the CDN. They never call /api and
 *  never wake the database. Island content (restaurants, beaches…) still
 *  comes from the bundled island files, so island improvements reach every
 *  guide without republishing.
 *
 *  Lookup order (see main.tsx):
 *    1. bundled property file, unless it is marked `cloud: true`
 *    2. published file from the cache
 *    3. bundled file again as a backup (for `cloud: true` guides), else not found
 * ========================================================================== */

/** Shape of guides/<slug>.json. Keep in sync with api/_lib/publish.ts. */
export interface GuideSnapshot {
  v: 1
  slug: string
  status: 'live' | 'paused'
  publishedAt: string
  /** The owner's property, unresolved (island id + exclude/override/extra). Absent when paused. */
  property?: Property
}

export type GuideLoad =
  | { kind: 'live'; property: Property }
  | { kind: 'paused' }
  | { kind: 'missing' }

/** URL of one guide's published file, or undefined when no cache is configured. */
export function guideFileUrl(slug: string): string | undefined {
  if (!GUIDE_DATA_URL) return undefined
  return `${GUIDE_DATA_URL}/guides/${encodeURIComponent(slug)}.json`
}

/** Fetch a published guide. Any failure (no cache, 404, timeout, bad JSON) counts as missing. */
export async function loadPublishedGuide(slug: string, timeoutMs = 5000): Promise<GuideLoad> {
  const url = guideFileUrl(slug)
  if (!url) return { kind: 'missing' }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(url, { signal: controller.signal })
    if (!res.ok) return { kind: 'missing' }
    const data = (await res.json()) as Partial<GuideSnapshot>
    if (data.v !== 1 || data.slug !== slug) return { kind: 'missing' }
    if (data.status === 'paused') return { kind: 'paused' }
    if (data.status === 'live' && data.property?.island) return { kind: 'live', property: data.property }
    return { kind: 'missing' }
  } catch {
    return { kind: 'missing' }
  } finally {
    clearTimeout(timer)
  }
}
