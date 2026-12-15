# Self-serve owner app: setup

Everything below is done once per environment (Preview first, Production later).
All variables are listed in `app/.env.example`.

## 1. Database (Neon)

1. Create a Neon project (free tier). Make a branch called `preview` for Preview
   deployments; use `main` for Production later.
2. Vercel → Settings → Environment Variables: `DATABASE_URL` = the branch's
   connection string (one value per environment).
3. Create the tables: `cd app && DATABASE_URL=… npm run db:migrate`.

## 2. Guide files (Vercel Blob)

1. Vercel → Storage → create/connect a Blob store (adds `BLOB_READ_WRITE_TOKEN`).
2. Set `VITE_GUIDE_DATA_URL` to the store's public base URL
   (`https://<id>.public.blob.vercel-storage.com`).

## 3. Sign-in

- `BETTER_AUTH_SECRET`: `openssl rand -base64 32`
- `BETTER_AUTH_URL`: the site URL (Production). Previews are trusted automatically.
- Password-reset emails: Resend account → `RESEND_API_KEY` and `EMAIL_FROM`
  (e.g. `Welcome Book <hello@your-domain>`, domain verified in Resend).
- Optional Google button: Google Cloud OAuth client with redirect URI
  `<site>/api/auth/callback/google` → `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`,
  `VITE_GOOGLE_SIGNIN=1`.

## 4. Payments (Stripe)

1. Products → add "Welcome Book", recurring price 55 EUR / year → `STRIPE_PRICE_ID`.
   If the price changes, create a new Price and set `VITE_PRICE_EUR` to match.
2. `STRIPE_SECRET_KEY` (test key on Preview, live key on Production).
3. Developers → Webhooks → endpoint `<site>/api/stripe/webhook`, events
   `checkout.session.completed`, `customer.subscription.updated`,
   `customer.subscription.deleted` → `STRIPE_WEBHOOK_SECRET`.
4. Settings → Billing → Customer portal: enable cancel + payment method update.
   Settings → Emails: enable receipts and renewal reminders.
5. VAT: decide on Stripe Tax with the accountant.

Test card on Preview: `4242 4242 4242 4242`, any future date, any CVC.

## 5. Translation, notifications, admin

- `GEMINI_API_KEY` (already used by the analytics report).
- `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` (already set) — pings on new live
  guides and QR magnet orders.
- `ADMIN_EMAILS`: the admin's email. Sign up at `/app` with it once, then open `/admin`.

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
