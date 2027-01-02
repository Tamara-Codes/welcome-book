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

1. Products → add "Welcome Book" with a **one-time** price of 55 EUR (not recurring) → `STRIPE_PRICE_ID`.
   Each payment buys one year; nothing renews automatically.
2. `STRIPE_SECRET_KEY` (test key on Preview, live key on Production).
3. Developers → Webhooks → endpoint `<site>/api/stripe/webhook`, events
   `checkout.session.completed` and `checkout.session.async_payment_succeeded` → `STRIPE_WEBHOOK_SECRET`.
4. Settings → Emails: turn on successful payment receipts. Checkout also creates an invoice for each payment.
   No Customer Portal is needed.
5. VAT: none is charged (the seller is not in the VAT system), so leave Stripe Tax off and set prices as tax-exclusive with no tax rate.
6. Expiry reminders: a daily Vercel Cron (`/api/cron/expiry`, 07:00 UTC, production only) emails owners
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
