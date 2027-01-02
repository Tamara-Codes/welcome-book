import { put } from '@vercel/blob'

/* ============================================================================
 *  ☁️  PUBLISH A GUIDE — write its public JSON file to Vercel Blob
 * ----------------------------------------------------------------------------
 *  The guest guide reads guides/<slug>.json from the Blob CDN (see
 *  src/guideData.ts). Writing that file is the ONLY way a self-serve guide
 *  goes live, changes, or pauses. Guests never hit the database.
 *
 *  Needs BLOB_READ_WRITE_TOKEN (added automatically when Blob storage is
 *  connected to the Vercel project).
 * ========================================================================== */

/** Must match GuideSnapshot in src/guideData.ts. */
export interface GuideSnapshot {
  v: 1
  slug: string
  status: 'live' | 'paused'
  publishedAt: string
  /** The owner's unresolved Property object. Omitted when paused. */
  property?: unknown
}

/** Edits show to guests within about a minute. 60 s is Blob's minimum. */
const CACHE_SECONDS = 60

export function guidePath(slug: string): string {
  return `guides/${slug}.json`
}

async function write(snapshot: GuideSnapshot): Promise<string> {
  // Local dev without Blob: write to public/dev-guides/ instead, so the whole
  // flow works with VITE_GUIDE_DATA_URL=/dev-guides.
  if (!process.env.BLOB_READ_WRITE_TOKEN && process.env.NODE_ENV !== 'production') {
    const { mkdir, writeFile } = await import('node:fs/promises')
    const dir = new URL('../../public/dev-guides/guides/', import.meta.url)
    await mkdir(dir, { recursive: true })
    await writeFile(new URL(`${snapshot.slug}.json`, dir), JSON.stringify(snapshot))
    return `/dev-guides/${guidePath(snapshot.slug)}`
  }
  const blob = await put(guidePath(snapshot.slug), JSON.stringify(snapshot), {
    access: 'public',
    addRandomSuffix: false,
    contentType: 'application/json',
    cacheControlMaxAge: CACHE_SECONDS,
  })
  return blob.url
}

/** Make a guide public (or update it). Returns the file's public URL. */
export function publishGuide(slug: string, property: unknown): Promise<string> {
  return write({ v: 1, slug, status: 'live', publishedAt: new Date().toISOString(), property: { ...(property as object), ownerApp: true } })
}

/** Take a guide offline: guests see "unavailable, contact your host". */
export function pauseGuide(slug: string): Promise<string> {
  return write({ v: 1, slug, status: 'paused', publishedAt: new Date().toISOString() })
}
