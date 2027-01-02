import { betterAuth } from 'better-auth'
import { createHash } from 'node:crypto'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { anonymous } from 'better-auth/plugins'
import { eq, sql } from 'drizzle-orm'
import { db, schema } from './db.js'
import { sendEmail } from './email.js'

/* ============================================================================
 *  🔐  OWNER SIGN-IN (Better Auth)
 * ----------------------------------------------------------------------------
 *  Email + password, plus "Continue with Google" when GOOGLE_CLIENT_ID /
 *  GOOGLE_CLIENT_SECRET are set. Users and sessions live in our own Neon DB.
 *  Mounted at /api/auth/* (see api/auth.ts).
 *
 *  Temporary (anonymous) accounts: "Izradite svoj vodič" starts building
 *  straight away under a temporary account. When the owner later signs up or
 *  signs in, their drafts move to the real account (onLinkAccount) and the
 *  temporary one is deleted. Abandoned ones are removed by api/cron/expiry.ts.
 * ========================================================================== */

const google =
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ? { google: { clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET } }
    : undefined

/** Origins allowed to call the auth API: the configured site, Vercel's own
 *  deployment URLs, and the host the request was sent to (same-origin calls
 *  from whatever preview or domain is serving the app). */
const configuredOrigins = [
  process.env.BETTER_AUTH_URL,
  process.env.SITE_URL,
  process.env.VERCEL_URL && `https://${process.env.VERCEL_URL}`,
  process.env.VERCEL_BRANCH_URL && `https://${process.env.VERCEL_BRANCH_URL}`,
  process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`,
].filter((o): o is string => Boolean(o))

/** BETTER_AUTH_SECRET if set; otherwise derived from the (secret, server-only)
 *  database URL, so a fresh deployment works without an extra variable.
 *  Changing either signs every owner out once. */
const secret =
  process.env.BETTER_AUTH_SECRET ||
  createHash('sha256').update(`better-auth:${process.env.DATABASE_URL ?? ''}`).digest('base64')

export const auth = betterAuth({
  basePath: '/api/auth',
  secret,
  database: drizzleAdapter(db, { provider: 'pg', schema }),
  trustedOrigins: (request) => {
    const host = request?.headers.get('x-forwarded-host') ?? request?.headers.get('host')
    const proto = request?.headers.get('x-forwarded-proto') ?? (/^(localhost|127\.0\.0\.1)(:|$)/.test(host ?? '') ? 'http' : 'https')
    return host ? [...configuredOrigins, `${proto}://${host}`] : configuredOrigins
  },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    sendResetPassword: async ({ user, url }) => {
      await sendEmail(
        user.email,
        'Reset your password',
        `Hi ${user.name},\n\nOpen this link to choose a new password:\n${url}\n\nIf you didn't ask for this, ignore this email.`,
      )
    },
  },
  socialProviders: google,
  session: {
    // Owners edit rarely: long sessions, and cache the session in a signed
    // cookie so most requests don't need a database lookup.
    expiresIn: 60 * 60 * 24 * 30,
    cookieCache: { enabled: true, maxAge: 5 * 60 },
  },
  plugins: [
    anonymous({
      emailDomainName: 'temp.invalid',
      generateName: () => '',
      onLinkAccount: async ({ anonymousUser, newUser }) => {
        const from = anonymousUser.user.id
        const to = newUser.user.id
        if (from === to) return
        // Drafts follow the owner; fill the guide's host contact if it was left empty.
        await db
          .update(schema.property)
          .set({
            ownerId: to,
            data: sql`jsonb_set(jsonb_set(${schema.property.data}, '{host,name}',
              to_jsonb(coalesce(nullif(${schema.property.data}->'host'->>'name', ''), ${newUser.user.name}::text))),
              '{host,email}', to_jsonb(coalesce(nullif(${schema.property.data}->'host'->>'email', ''), ${newUser.user.email}::text)))`,
            updatedAt: new Date(),
          })
          .where(eq(schema.property.ownerId, from))
      },
    }),
  ],
})

export type Session = typeof auth.$Infer.Session
