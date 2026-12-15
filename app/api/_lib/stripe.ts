import Stripe from 'stripe'

/* Stripe client. STRIPE_SECRET_KEY: sk_test_… on previews, sk_live_… in
 * production. STRIPE_PRICE_ID: the yearly recurring Price (55 EUR; keep VITE_PRICE_EUR in sync). */
let client: Stripe | null = null

export function stripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY
  if (!key) throw new Error('STRIPE_SECRET_KEY is not set')
  client ??= new Stripe(key)
  return client
}

export function priceId(): string {
  const id = process.env.STRIPE_PRICE_ID
  if (!id) throw new Error('STRIPE_PRICE_ID is not set')
  return id
}

/** End of the paid period (moved onto subscription items in recent API versions). */
export function periodEnd(sub: Stripe.Subscription): Date | null {
  const end = sub.items.data[0]?.current_period_end
  return end ? new Date(end * 1000) : null
}

/** Statuses that keep a guide public. past_due keeps it up while Stripe retries the card. */
export function keepsGuideLive(status: Stripe.Subscription.Status): boolean {
  return status === 'active' || status === 'trialing' || status === 'past_due'
}

/** Origin of the current request, for Checkout return URLs. */
export function originOf(headers: Record<string, string | string[] | undefined>): string {
  const host = String(headers['x-forwarded-host'] ?? headers.host ?? '')
  const proto = String(headers['x-forwarded-proto'] ?? (host.startsWith('localhost') ? 'http' : 'https'))
  return `${proto}://${host}`
}
