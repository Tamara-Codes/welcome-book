import Stripe from 'stripe'

/* Stripe client. STRIPE_SECRET_KEY: sk_test_… on previews, sk_live_… in
 * production. STRIPE_PRICE_ID: a ONE-TIME Price of 55 EUR (not recurring;
 * keep VITE_PRICE_EUR in sync). Each payment buys one year; nothing renews
 * automatically. */
let client: Stripe | null = null

export function stripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY
  if (!key) throw new Error('STRIPE_SECRET_KEY is not set')
  client ??= new Stripe(key)
  return client
}

/** True once STRIPE_SECRET_KEY and STRIPE_PRICE_ID are set; the owner app's publish button turns on by itself. */
export function paymentsEnabled(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_PRICE_ID)
}

export function priceId(): string {
  const id = process.env.STRIPE_PRICE_ID
  if (!id) throw new Error('STRIPE_PRICE_ID is not set')
  return id
}

/** Owners may buy the next year once the current one has this many days left. */
export const RENEW_WINDOW_DAYS = 60

/** One year after the later of now and the current paid-until date. */
export function addYear(paidUntil: Date | null, now = new Date()): Date {
  const from = paidUntil && paidUntil > now ? paidUntil : now
  const next = new Date(from)
  next.setFullYear(next.getFullYear() + 1)
  return next
}

/** True when a guide may be paid for now (not paid, or inside the renewal window). */
export function canPay(paidUntil: Date | null, now = new Date()): boolean {
  if (!paidUntil) return true
  return paidUntil.getTime() - now.getTime() <= RENEW_WINDOW_DAYS * 86_400_000
}

/** Origin of the current request, for Checkout return URLs and email links. */
export function originOf(headers: Record<string, string | string[] | undefined>): string {
  const host = String(headers['x-forwarded-host'] ?? headers.host ?? '')
  const proto = String(headers['x-forwarded-proto'] ?? (host.startsWith('localhost') ? 'http' : 'https'))
  return `${proto}://${host}`
}
