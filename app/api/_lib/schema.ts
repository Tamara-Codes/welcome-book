import { sql } from 'drizzle-orm'
import { boolean, integer, jsonb, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core'

/* ============================================================================
 *  🗄️  DATABASE SCHEMA (Neon Postgres, Drizzle)
 * ----------------------------------------------------------------------------
 *  user / session / account / verification are Better Auth's tables.
 *  property is ours: one row per owner guide, `data` holds the exact
 *  `Property` object from src/data/content.ts as JSON.
 *
 *  Change this file, then `npm run db:generate` to write a migration and
 *  `npm run db:migrate` to apply it.
 * ========================================================================== */

/* ---------- Better Auth ---------- */

export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('email_verified').notNull().default(false),
  image: text('image'),
  /** Temporary account (Better Auth anonymous plugin) until the owner signs up. */
  isAnonymous: boolean('is_anonymous').default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const session = pgTable('session', {
  id: text('id').primaryKey(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  token: text('token').notNull().unique(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  userId: text('user_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
})

export const account = pgTable('account', {
  id: text('id').primaryKey(),
  accountId: text('account_id').notNull(),
  providerId: text('provider_id').notNull(),
  userId: text('user_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  accessToken: text('access_token'),
  refreshToken: text('refresh_token'),
  idToken: text('id_token'),
  accessTokenExpiresAt: timestamp('access_token_expires_at', { withTimezone: true }),
  refreshTokenExpiresAt: timestamp('refresh_token_expires_at', { withTimezone: true }),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const verification = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

/* ---------- Owner guides ---------- */

export type PropertyStatus = 'draft' | 'live' | 'paused'
export type CardStatus = 'none' | 'requested' | 'ordered' | 'sent'

export const property = pgTable('property', {
  id: uuid('id').primaryKey().defaultRandom(),
  ownerId: text('owner_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  slug: text('slug').notNull().unique(),
  status: text('status').$type<PropertyStatus>().notNull().default('draft'),
  /** The guide itself: exactly the `Property` type from src/data/content.ts. */
  data: jsonb('data').notNull(),
  /** Language the owner types in; the other 8 are auto-translated. */
  sourceLang: text('source_lang').notNull().default('hr'),

  /* -- Payment (Stripe, or set by hand from /admin) -- */
  stripeCustomerId: text('stripe_customer_id'),
  /** Unused since payments became one-time (kept so old rows still load). */
  stripeSubscriptionId: text('stripe_subscription_id'),
  /** none | publishing (paid, guide not public yet) | paid (Stripe) | refunded | manual (activated from /admin). */
  subStatus: text('sub_status').notNull().default('none'),
  /** End of the paid year. Each payment adds one year from max(now, paidUntil). */
  paidUntil: timestamp('paid_until', { withTimezone: true }),
  /** Last Stripe Checkout session applied, so a retried webhook never adds a second year. */
  lastPaymentId: text('last_payment_id'),
  /** Every Checkout session applied, plus `refund:<session>` for refunded ones. */
  paymentIds: text('payment_ids').array().notNull().default(sql`'{}'::text[]`),
  /** Expiry emails already sent for the current year: null | '30' | '7' | 'expired'. */
  reminderSent: text('reminder_sent'),
  /** Free-text note for guides activated by hand (bank transfer, existing customer…). */
  paymentNote: text('payment_note'),

  /* -- Free QR fridge magnets, one per apartment (column names say "card") -- */
  cardStatus: text('card_status').$type<CardStatus>().notNull().default('none'),
  /** How many magnets: one per apartment. */
  cardQuantity: integer('card_quantity').notNull().default(1),
  /** Postal address or Box Now locker. */
  cardDelivery: text('card_delivery'),

  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  publishedAt: timestamp('published_at', { withTimezone: true }),
})

export type PropertyRow = typeof property.$inferSelect
