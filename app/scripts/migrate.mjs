/**
 * Runs database migrations during `npm run build` when DATABASE_URL is set
 * (Vercel sets it once the Neon database is connected). Without it, does
 * nothing, so builds without a database keep working.
 */
import { fileURLToPath } from 'node:url'

const url = process.env.DATABASE_URL
if (!url) {
  console.log('[migrate] DATABASE_URL not set, skipping')
  process.exit(0)
}
const folder = fileURLToPath(new URL('../drizzle', import.meta.url))

if (/\.neon\.tech|\.neon\.build/.test(url)) {
  const { neon } = await import('@neondatabase/serverless')
  const { drizzle } = await import('drizzle-orm/neon-http')
  const { migrate } = await import('drizzle-orm/neon-http/migrator')
  await migrate(drizzle(neon(url)), { migrationsFolder: folder })
} else {
  const pg = (await import('pg')).default
  const { drizzle } = await import('drizzle-orm/node-postgres')
  const { migrate } = await import('drizzle-orm/node-postgres/migrator')
  const pool = new pg.Pool({ connectionString: url })
  await migrate(drizzle(pool), { migrationsFolder: folder })
  await pool.end()
}
console.log('[migrate] database is up to date')
