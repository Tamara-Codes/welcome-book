# Self-serve owner app: architecture

Setup steps: `docs/self-serve-setup.md`.

## Goal

Owners do everything themselves: sign up, build their guide, pay 55 EUR/year
through Stripe, and go live with a QR code. The admin page is for visibility and
QR magnet orders.

Owner flow:

1. Tries the public demo guide (`/mila`).
2. Signs up at `/app`, picks their town from a drop-down (the 4 towns with content
   today: Krk, Crikvenica, Selce, Ždrelac) and a web address (slug).
3. Fills in settings: which sections to show, host contact, Wi-Fi, check-in/out, house
   rules. Sees a **private preview** of their real guide.
4. Clicks **Pay and go live** → Stripe Checkout, 55 EUR for one year (one-time payment, no auto-renewal, no trial).
5. Payment confirmed by Stripe's webhook → the guide is public at `/<slug>`, the owner
   downloads a printable QR PDF, and can order free QR fridge magnets (one per apartment).

**Product name and domain live in one file** (`app/src/product.ts`: `PRODUCT_NAME`,
`SITE_URL`, support email), so a rename is a one-line change.

Hard constraints:

- The live guides (`mila`, `apartmanihosnjak`, `adria`, `selce`, `apartmani-sonia`,
  `beach-villa-selce`, `zdrelac`) keep working unchanged, from today's files.
- Guests never touch the database. Only owner edits and the admin page do.
- Neon free tier is the cost target. Vercel Pro is already in place.
- Keep the 9 languages: en, hr, de, it, sl, pl, cs, hu, sk.

## How it fits today's code

The guide is a Vite + React SPA on Vercel. `src/data/content.ts` holds the `Property`
type and a `properties` registry; `resolveProperty(slug)` merges a property with its
island and applies `exclude` / `override` / `extra`. The legacy picker uploads photos to Vercel Blob
(`api/upload.ts`), Gemini (`api/_lib/gemini.ts`) and Telegram (`api/_lib/telegram.ts`)
already exist.

**An owner's guide is the same `Property` object, stored as JSON instead of a `.ts`
file.** Views, islands and `resolveProperty` don't change.

## 1. Guide pages: cached file, no database

```
Payment confirmed / owner saves a live guide
   ──► API ──► Neon (source of truth)
            └─► writes guides/<slug>.json to Vercel Blob (public CDN)

Guest opens /<slug> ──► static SPA ──► fetch guides/<slug>.json from the CDN
                                       └─ 404? ──► bundled property file (today's guides)
                                                   └─ none? ──► not found
```

- The JSON file is written only when a guide is live. Drafts never get one, so an
  unpaid guide is never public.
- The file holds the unresolved `Property`; the browser merges it with the bundled
  island file like today, so island improvements still reach everyone.
- CDN cache about 60 s, so an owner's edits show within a minute.
- The guide never calls `/api` and never wakes Neon.
- Pausing a guide (year ended and not paid again) writes `{ "status": "paused" }` and the guide
  shows a friendly "unavailable, contact your host" page.
- Reserved slugs: `app`, `admin`, `api`, `pick`, plus the existing file slugs.

## 2. Data model (Neon Postgres, Drizzle, `@neondatabase/serverless` HTTP driver)

Auth tables (`user`, `session`, `account`, `verification`) come from Better Auth.

```
property
  id            uuid pk
  owner_id      fk user
  slug          text unique
  status        'draft' | 'live' | 'paused'
  data          jsonb      -- exactly the Property type, validated with zod
  source_lang   text       -- language the owner types in (usually hr)
  stripe_customer_id
  sub_status    text       -- none | publishing (paid, not public yet) | paid (Stripe) | manual (from /admin)
  paid_until    timestamptz -- end of the paid year
  last_payment_id text     -- last Checkout session applied (webhook retries add no extra year)
  reminder_sent text       -- expiry emails sent this year: null | 30 | 7 | expired
  payment_note  text       -- for guides activated by hand from /admin
  card_status   'none' | 'requested' | 'ordered' | 'sent'   -- free QR fridge magnets
  card_quantity int        -- magnets: one per apartment
  card_delivery text       -- address or Box Now locker
  created_at, updated_at, published_at
```

One table for the business side. Section choice: new optional `Property.sections`
(default all) plus the existing `exclude` list for individual island cards.

## 3. Sign-in

**Better Auth** in the same Neon DB: email + password (with verification and reset
emails via Resend's free tier) and "Continue with Google". Runs only on `/app` and
`/admin`. Admin access is an email allowlist (`ADMIN_EMAILS`).

## 4. Payment (Stripe Checkout, automatic)

- One one-time payment of `VITE_PRICE_EUR` (55) for a year. One payment per guide (building),
  whatever the number of apartments. Nothing renews automatically, so there is nothing to cancel.
- **Pay and go live** creates a Checkout Session (`mode: payment`, invoice created) and redirects.
- The payment is applied by whichever comes first: the signature-verified webhook `/api/stripe/webhook`, or
  `/api/owner/confirm` when the owner returns from Stripe. It adds one year from the later of today and
  `paid_until`, once per session, then publishes the guide. A failed publish is retried without adding a year.
- In the last 60 days of a year the owner app shows **Pay for another year**; the new year is
  added on top, so paying early loses nothing.
- Daily cron `/api/cron/expiry`: reminder emails 30 and 7 days before the end (with the pay
  link), then pauses the guide and emails the owner when the year has ended.
- VAT: none charged (seller not in the VAT system); Stripe Tax stays off.

## 5. QR codes

- **Right after payment**, the owner dashboard offers PNG, SVG and a print-ready
  **PDF** (A6 card plus an A4 sheet of 4, "Scan for your guest guide" in several
  languages, styled like `flyer/qr-hosnjak-card.png`). Built in the browser with
  `qrcode` + `pdf-lib`. No server cost.
- **Free QR fridge magnets, one per apartment:** the owner enters how many
  apartments they have and an address or Box Now locker. The order shows on
  `/admin` with the quantity, the QR download for the printer and `ordered` →
  `sent` buttons.

## 6. Translation (9 languages)

- Owners type once in their own language. On save, the API translates changed text
  fields into the other 8 languages with Gemini in one batched call and stores all 9.
  Never stores a Croatian string as `en` (same rule as the picker).
- Owners can correct any language by hand; hand edits aren't overwritten unless the
  source text changes. UI labels are already translated in `src/i18n/ui.ts`.
- Owner app UI: hr and en.

## 7. Existing guides

Nothing moves. They have no cached file, so they keep loading from their `.ts` files.
If an existing owner wants to self-edit later, a small script imports their file into a
`property` row and publishes it; from then on the cached file wins. `/pick/<slug>`
keeps working.

## 8. Build order

All on a long-lived branch with Vercel preview deploys, Stripe test mode and a separate
Neon branch for preview data. Nothing reaches production until it's approved.

| # | Milestone | Done when |
|---|---|---|
| **M1** | **Cached guide loading** | The guide loads `guides/<slug>.json` from Blob and falls back to the files; a script publishes one test guide; existing guides look identical; no DB on the guest path. |
| M2 | Sign-in + draft | Neon, Drizzle, Better Auth at `/app`; owner picks town and slug and gets a draft with private preview. |
| M3 | Settings editor | Sections, host, Wi-Fi, check-in/out, house rules; auto-translate on save. |
| M4 | Stripe | One-time Checkout, webhook, yearly expiry with reminders; payment publishes the guide. |
| M5 | Admin + QR | `/admin` owner list and statuses, manual go-live, QR magnet orders; owner QR PDF. Then launch. |

Neon note: guests are on the CDN, so the DB only wakes for owner sessions and the
admin page. That is well inside the free tier.

The guest guide has no apartments/prices page: guests are already in the
apartment, so the guide covers the stay (Wi-Fi, rules, contacts, surroundings).
`Property.apartments` stays in the type for the legacy picker and is always
empty for self-serve guides.
