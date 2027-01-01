import Stripe from 'stripe'

/* Stripe client. STRIPE_SECRET_KEY: sk_test_… on previews, sk_live_… in
 * production. Each payment buys one year; nothing renews automatically. */
let client: Stripe | null = null

export function stripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY
  if (!key) throw new Error('STRIPE_SECRET_KEY is not set')
  client ??= new Stripe(key)
  return client
}

/** Turns on the owner app's publish button. Live keys also need the webhook
 *  secret: without it, someone who pays and closes the tab would not go live. */
export function paymentsEnabled(): boolean {
  const key = process.env.STRIPE_SECRET_KEY
  if (!key) return false
  return !key.includes('_live_') || Boolean(process.env.STRIPE_WEBHOOK_SECRET)
}

/** What Checkout sells: one year, one-time. The amount is the one the owner app
 *  shows (VITE_PRICE_EUR, default as in src/product.ts), unless STRIPE_PRICE_ID is set. */
export function yearLineItem(): Stripe.Checkout.SessionCreateParams.LineItem {
  if (process.env.STRIPE_PRICE_ID) return { price: process.env.STRIPE_PRICE_ID, quantity: 1 }
  const eur = Number(process.env.VITE_PRICE_EUR?.trim() || 55)
  const name = process.env.VITE_PRODUCT_NAME?.trim() || 'Welcome Book'
  return {
    quantity: 1,
    price_data: {
      currency: 'eur',
      unit_amount: Math.round(eur * 100),
      product_data: { name: `${name}: digitalni vodič za goste, 1 godina` },
    },
  }
}

/** Owners may buy the next year once the current one has this many days left. */
export const RENEW_WINDOW_DAYS = 60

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
