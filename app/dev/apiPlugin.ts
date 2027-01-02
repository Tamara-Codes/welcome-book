import type { Plugin } from 'vite'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import type { IncomingMessage, ServerResponse } from 'node:http'

/**
 * `npm run dev` serves the Vercel functions in api/ too, so the owner app
 * works locally without `vercel dev`. Loads each api/<path>.ts through Vite
 * (TypeScript, hot reload) and adds the small part of Vercel's req/res
 * helpers our handlers use: req.query, req.body, res.status(), res.json(),
 * res.send(). Dev only — production runs on Vercel.
 *
 * Reads server env vars (DATABASE_URL, BETTER_AUTH_SECRET…) from .env /
 * .env.local into process.env.
 */
export function devApi(env: Record<string, string>): Plugin {
  return {
    name: 'dev-api',
    configureServer(server) {
      for (const [k, v] of Object.entries(env)) if (process.env[k] === undefined) process.env[k] = v

      server.middlewares.use(async (req: IncomingMessage, res: ServerResponse, next) => {
        const url = new URL(req.url ?? '/', 'http://localhost')
        if (!url.pathname.startsWith('/api/')) return next()

        // /api/auth/* → api/auth.ts (Vercel does this with a rewrite).
        const route = url.pathname.startsWith('/api/auth/') ? 'auth' : url.pathname.slice(5).replace(/\/$/, '')
        const file = resolve(server.config.root, 'api', `${route}.ts`)
        if (!existsSync(file)) return next()

        try {
          const r = req as IncomingMessage & { query: Record<string, string>; body?: unknown }
          r.query = Object.fromEntries(url.searchParams)
          // Better Auth and the Stripe webhook read the raw stream themselves.
          if (route !== 'auth' && !route.startsWith('stripe/') && req.method !== 'GET' && req.method !== 'HEAD') {
            const chunks: Buffer[] = []
            for await (const c of req) chunks.push(c as Buffer)
            const raw = Buffer.concat(chunks).toString('utf8')
            r.body = raw && (req.headers['content-type'] ?? '').includes('json') ? JSON.parse(raw) : raw
          }
          const s = res as ServerResponse & Record<string, unknown>
          s.status = (code: number) => ((res.statusCode = code), s)
          s.json = (data: unknown) => {
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify(data))
            return s
          }
          s.send = (data: unknown) => (res.end(typeof data === 'string' || Buffer.isBuffer(data) ? data : JSON.stringify(data)), s)

          const mod = await server.ssrLoadModule(file)
          await mod.default(r, s)
        } catch (err) {
          console.error(`[dev-api] ${route}:`, err)
          if (!res.headersSent) {
            res.statusCode = 500
            res.end(JSON.stringify({ error: 'server_error' }))
          }
        }
      })
    },
  }
}
