/* ============================================================================
 *  🏷️  PRODUCT NAME, DOMAIN & CONTACT — the ONE place to rename the product
 * ----------------------------------------------------------------------------
 *  Shared across every owner's guide, the owner app and the admin page.
 *  The name and domain are still being decided: change them here (and in
 *  the env vars below) and everything that reads these constants follows.
 * ========================================================================== */

/** Product name shown in headers, emails and the owner app. */
export const PRODUCT_NAME = (import.meta.env.VITE_PRODUCT_NAME as string | undefined)?.trim() || 'Welcome Book'

/** Public site address with no trailing slash, e.g. "https://www.welcomebook.eu".
 *  Guide links and QR codes are built from it: `${SITE_URL}/<slug>`. */
export const SITE_URL = (
  (import.meta.env.VITE_SITE_URL as string | undefined)?.trim() || 'https://www.welcomebook.eu'
).replace(/\/+$/, '')

/** Base URL of the public Vercel Blob store holding published guides, with no
 *  trailing slash, e.g. "https://abc123.public.blob.vercel-storage.com".
 *  Unset = published guides are off and every guide loads from its bundled file. */
export const GUIDE_DATA_URL = (import.meta.env.VITE_GUIDE_DATA_URL as string | undefined)?.trim().replace(/\/+$/, '') || ''

/** Yearly price in EUR, shown in the owner app. Must match the Stripe Price
 *  behind STRIPE_PRICE_ID (Stripe charges that Price, not this number). */
export const PRICE_EUR = Number((import.meta.env.VITE_PRICE_EUR as string | undefined)?.trim() || 55)

/** Public URL of one guide — what its QR code points at. */
export function guideUrl(slug: string): string {
  return `${SITE_URL}/${slug}`
}
