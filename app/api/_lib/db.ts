import { neon } from '@neondatabase/serverless'
import { drizzle as drizzleNeon, type NeonHttpDatabase } from 'drizzle-orm/neon-http'
import { drizzle as drizzlePg } from 'drizzle-orm/node-postgres'
import pg from 'pg'
import * as schema from './schema.js'

/* ============================================================================
 *  Database client. Only owner/admin API routes import this — guest guides
 *  never touch the database (see src/guideData.ts).
 *
 *  Neon URLs use Neon's HTTP driver (one HTTPS request per query, no pool to
 *  keep warm). Any other URL (e.g. a local Postgres for development) uses
 *  node-postgres.
 * ========================================================================== */

const url = process.env.DATABASE_URL
if (!url) throw new Error('DATABASE_URL is not set')

const isNeon = /\.neon\.tech|\.neon\.build/.test(url)

// Both drivers expose the same query builder; type it as one so call sites
// don't see a union. (No transactions: Neon's HTTP driver doesn't do them.)
export const db: NeonHttpDatabase<typeof schema> = isNeon
  ? drizzleNeon(neon(url), { schema })
  : (drizzlePg(new pg.Pool({ connectionString: url, max: 3 }), { schema }) as unknown as NeonHttpDatabase<typeof schema>)

export { schema }
