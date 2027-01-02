import { eq } from 'drizzle-orm'
import { db, schema } from './db.js'
import { isLang } from './languages.js'
import { pauseGuide, publishGuide } from './publish.js'
import { notifyAdmin } from './notify.js'
import { sendEmail } from './email.js'
import { fillTranslations, isFullyTranslated } from './translate.js'

type Row = typeof schema.property.$inferSelect

/**
 * Make a guide public: finish any missing translations, write its public
 * file, mark it live. Used by the Stripe webhook and the admin page.
 */
export async function goLive(row: Row, extra: Partial<Row> = {}): Promise<void> {
  const data = row.data as Record<string, unknown>
  if (!isFullyTranslated(data)) await fillTranslations(data, isLang(row.sourceLang) ? row.sourceLang : 'hr')
  await publishGuide(row.slug, data)
  const firstTime = !row.publishedAt
  await db
    .update(schema.property)
    .set({ ...extra, data, status: 'live', publishedAt: new Date(), updatedAt: new Date() })
    .where(eq(schema.property.id, row.id))
  // Magnets: the locker was entered while building, so the order goes out now.
  if (row.cardStatus === 'none' && row.cardDelivery) {
    await db.update(schema.property).set({ cardStatus: 'requested' }).where(eq(schema.property.id, row.id))
    await notifyAdmin(`🧲 ${row.cardQuantity} QR magnet(s) for /${row.slug}, BOX NOW:\n${row.cardDelivery}`)
  }
  if (firstTime) await emailOwner(row, data).catch((err) => console.error('owner confirmation email failed', err))
  if (firstTime) await notifyAdmin(`🎉 New guide live: ${(data.property as { name?: string })?.name ?? row.slug} → /${row.slug}`)
}

/** Take a guide offline (guests see "unavailable"). Data is kept. */
export async function pause(row: Row, extra: Partial<Row> = {}): Promise<void> {
  await pauseGuide(row.slug)
  await db
    .update(schema.property)
    .set({ ...extra, status: 'paused', updatedAt: new Date() })
    .where(eq(schema.property.id, row.id))
}

/** First-time confirmation to the owner: the guide link and where to find the QR code. */
async function emailOwner(row: Row, data: Record<string, unknown>): Promise<void> {
  const [owner] = await db.select({ email: schema.user.email }).from(schema.user).where(eq(schema.user.id, row.ownerId))
  if (!owner?.email) return
  const site = (process.env.PUBLIC_SITE_URL || 'https://www.welcomebook.eu').replace(/\/$/, '')
  const name = (data.property as { name?: string })?.name ?? row.slug
  const guide = `${site}/${row.slug}`
  const app = `${site}/app/guide/${row.id}`
  const magnets = row.cardDelivery
    ? `\nNa BOX NOW paketomat ${row.cardDelivery} šaljemo Vam ${magnetCount(row.cardQuantity || 1)}. Zalijepite ${(row.cardQuantity || 1) === 1 ? 'ga na hladnjak' : 'po jedan na hladnjak u svakom apartmanu'}, a gosti ga samo skeniraju mobitelom.\n`
    : ''
  await sendEmail(
    owner.email,
    `Vaš vodič je objavljen: ${name}`,
    `Pozdrav!

Hvala Vam na povjerenju. Vaš vodič "${name}" od sada je dostupan gostima.

Vodič za goste:
${guide}

Uređivanje vodiča i QR kod za ispis:
${app}
${magnets}
Ako imate bilo kakvih pitanja, tu smo. Pišite nam na hello@welcomebook.eu.

Želimo Vam uspješnu sezonu i zadovoljne goste!

Vaš Welcome Book tim
`,
  )
}

/** Croatian plural for "n free QR magnets". */
function magnetCount(n: number): string {
  const ones = n % 10
  const teen = n % 100 >= 11 && n % 100 <= 14
  if (ones === 1 && !teen) return `${n} besplatni QR magnet`
  if (ones >= 2 && ones <= 4 && !teen) return `${n} besplatna QR magneta`
  return `${n} besplatnih QR magneta`
}
