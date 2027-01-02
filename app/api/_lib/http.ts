import type { VercelRequest, VercelResponse } from '@vercel/node'
import { fromNodeHeaders } from 'better-auth/node'
import { auth, type Session } from './auth.js'

/** The signed-in owner, or null. */
export async function getSession(req: VercelRequest): Promise<Session | null> {
  return auth.api.getSession({ headers: fromNodeHeaders(req.headers) })
}

/** The signed-in owner, or sends 401 and returns null. */
export async function requireUser(req: VercelRequest, res: VercelResponse): Promise<Session['user'] | null> {
  const session = await getSession(req)
  if (!session) {
    res.status(401).json({ error: 'not_signed_in' })
    return null
  }
  return session.user
}

/** Admin check: signed in with an email listed in ADMIN_EMAILS (comma-separated). */
export function isAdminEmail(email: string): boolean {
  const list = (process.env.ADMIN_EMAILS ?? '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
  return list.includes(email.toLowerCase())
}

export function methodNotAllowed(res: VercelResponse, allowed: string[]) {
  res.setHeader('Allow', allowed.join(', '))
  res.status(405).json({ error: 'method_not_allowed' })
}
