import type { IncomingMessage, ServerResponse } from 'node:http'
import { toNodeHandler } from 'better-auth/node'
import { auth } from './_lib/auth.js'

/* All of /api/auth/* is rewritten here (see vercel.json) and handed to Better
 * Auth. The rewrite passes the sub-path as ?__path= in case the platform
 * reports the rewritten URL; restore the original URL before routing. */
const handler = toNodeHandler(auth)

export default function authRoute(req: IncomingMessage, res: ServerResponse) {
  const url = new URL(req.url ?? '/', 'http://local')
  const sub = url.searchParams.get('__path')
  if (sub !== null) {
    url.searchParams.delete('__path')
    const qs = url.searchParams.toString()
    req.url = `/api/auth/${sub}${qs ? `?${qs}` : ''}`
  }
  return handler(req, res)
}
