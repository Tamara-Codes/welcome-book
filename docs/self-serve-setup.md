# Self-serve owner app: setup

Everything below is done once per environment (Preview first, Production later).
All variables are listed in `app/.env.example`.

## 1. Database (Neon)

1. Vercel → Storage → Create Database → Neon (free plan, Frankfurt), connected to
   the project for Production and Preview. This sets `DATABASE_URL`.
2. Tables are created automatically: `npm run build` runs `scripts/migrate.mjs`
   whenever `DATABASE_URL` is set.

## 2. Guide files (Vercel Blob)

The project's existing public Blob store is reused (it provides
`BLOB_READ_WRITE_TOKEN`). The public base URL is derived from that token at build
time; set `VITE_GUIDE_DATA_URL` only to override it.

## 3. Sign-in

- `BETTER_AUTH_SECRET` (optional): `openssl rand -base64 32`. Without it, a secret
  is derived from `DATABASE_URL`.
- `BETTER_AUTH_URL`: the site URL (Production). Previews are trusted automatically.
- Password-reset emails: Resend account → `RESEND_API_KEY` and `EMAIL_FROM`
  (e.g. `Welcome Book <hello@your-domain>`, domain verified in Resend).
- Optional Google button: Google Cloud OAuth client with redirect URI
  `<site>/api/auth/callback/google` → `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`,
  `VITE_GOOGLE_SIGNIN=1`.

## 4. Payments (Stripe)

No product or price needs to be created in Stripe: Checkout charges `VITE_PRICE_EUR` (69) as a one-time
payment. Each payment buys one year; nothing renews automatically.

**Test first (Preview):**

1. Stripe dashboard, in a sandbox / test mode → Developers → API keys → copy the secret key (`sk_test_…`).
2. Vercel → project → Settings → Environment Variables → `STRIPE_SECRET_KEY` = that key, **Preview only**. Redeploy the preview.
   The publish button turns on by itself. The webhook is optional here: the app also confirms the payment
   when the owner returns from Stripe.

**Then live (Production):**

1. Same page in live mode → `sk_live_…` → `STRIPE_SECRET_KEY`, **Production only**.
2. [Webhooks](https://dashboard.stripe.com/webhooks) in live mode → Create an event destination → Your account →
   payload format **Snapshot** → events `checkout.session.completed`, `checkout.session.async_payment_succeeded` and `charge.refunded` →
   Webhook endpoint → URL `<site>/api/stripe/webhook` (the final address, one that does not redirect, e.g. with `www` if the site uses it).
3. Reveal the signing secret (`whsec_…`) → `STRIPE_WEBHOOK_SECRET`, **Production only**. With a live key the publish
   button stays off until this is set, so nobody can pay without their guide going live.
4. Redeploy production.

Other settings:

- Settings → Emails: turn on successful payment receipts. Checkout also creates a Stripe invoice for each payment.
- Checkout offers card only. Apple Pay and Google Pay count as card: to hide them, turn them off in Settings →
  Payment methods (separately in the sandbox and in live mode).
- Refunds: terms say none after publishing. If you refund a payment in full in Stripe anyway, that year is taken back
  and the guide goes offline if no paid time is left. Partial refunds change nothing in the app.
- VAT: none is charged (the seller is not in the VAT system), so leave Stripe Tax off.
- Optional `STRIPE_PRICE_ID`: charge a one-time Stripe Price instead; it must match `VITE_PRICE_EUR`.
- Use a separate Neon branch for Preview, so test payments never mark real guides as paid.
- If publishing fails after a payment, the admin gets an email, the owner sees "payment received", and
  Stripe retries for up to three days (or press Resend on the event in Stripe).
- Expiry reminders: a daily Vercel Cron (`/api/cron/expiry`, 07:00 UTC, production only) emails owners
  30 and 7 days before their year ends and pauses the guide when it has ended. Optional: set
  `CRON_SECRET` (any random string) so only Vercel can call it. Reminder emails need Resend (below).

Test card on Preview: `4242 4242 4242 4242`, any future date, any CVC.

## 5. Translation, notifications, admin

- `GEMINI_API_KEY` (already used by the analytics report).
- `ADMIN_EMAILS`: the admin's email. It also receives an email for every new live
  guide, QR magnet order and expiry (needs `RESEND_API_KEY`; without it they are only logged). Sign up at `/app` with it once, then open `/admin`.

## 6. Name and domain

`VITE_PRODUCT_NAME` and `VITE_SITE_URL` (defaults in `app/src/product.ts`). QR
codes point at `<VITE_SITE_URL>/<slug>`, so set the final domain before printing
QR codes or magnets.

## Local development

```bash
cd app
cp .env.example .env.local   # fill DATABASE_URL (any local Postgres) + BETTER_AUTH_SECRET
echo "VITE_GUIDE_DATA_URL=/dev-guides" >> .env.local
npm run db:migrate
npm run dev                  # site + API on http://localhost:5173
```

Without Blob, Stripe, Gemini or Resend keys, local dev writes guide files to
`public/dev-guides/`, fakes translations as `[de] …`, and prints emails to the
terminal. Stripe Checkout itself needs a test key.
