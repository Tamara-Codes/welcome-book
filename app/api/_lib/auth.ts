import { betterAuth } from 'better-auth'
import { createHash } from 'node:crypto'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { db, schema } from './db.js'
import { sendEmail } from './email.js'

/* ============================================================================
 *  🔐  OWNER SIGN-IN (Better Auth)
 * ----------------------------------------------------------------------------
 *  Email + password, plus "Continue with Google" when GOOGLE_CLIENT_ID /
 *  GOOGLE_CLIENT_SECRET are set. Users and sessions live in our own Neon DB.
 *  Mounted at /api/auth/* (see api/auth.ts).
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
})

export type Session = typeof auth.$Infer.Session
