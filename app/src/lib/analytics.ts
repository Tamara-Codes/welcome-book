/**
 * Analytics: Vercel Web Analytics (cookieless, no consent banner needed).
 *
 * Page views are tracked automatically. Custom events (Pro plan) are sent with
 * `track()`; Pro allows up to 2 properties per event.
 *
 * Events in use:
 *   demo_opened       { location }  "Isprobajte demo" clicks
 *   buy_clicked       { location }  "Izradite svoj vodič" clicks
 *   pricing_viewed                   pricing section scrolled into view
 *   inquiry_submitted { source }     waitlist form sent
 *   campaign_visit    { source, page } visit with ?utm_source=… (e.g. the
 *                                    flyer QR, utm_source=letak-krk). Sent as an
 *                                    event because Vercel's own UTM reports need
 *                                    the paid Web Analytics Plus add-on.
 *
 * Analytics must be enabled once in the Vercel project (Analytics tab).
 * Nothing is sent in local development.
 */
import { inject, track as vercelTrack } from '@vercel/analytics'

type Props = Record<string, string | number | boolean | null>

export function track(event: string, data?: Props): void {
  vercelTrack(event, data)
}

/** Call once at startup. */
export function initAnalytics(): void {
  inject({ mode: import.meta.env.DEV ? 'development' : 'production', debug: false })

  const params = new URLSearchParams(window.location.search)
  const source = params.get('utm_source')
  if (source) track('campaign_visit', { source, page: window.location.pathname })
}
