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
  const magnets = row.cardStatus === 'none' && row.cardDelivery ? '\nVaš besplatni QR magnet šaljemo na odabrani BOX NOW paketomat. / Your free QR magnet is on its way to your BOX NOW locker.\n' : ''
  await sendEmail(
    owner.email,
    `Vaš vodič je objavljen / Your guide is live: ${name}`,
    `Hvala na uplati! Vaš vodič "${name}" je objavljen.

Vodič za goste: ${guide}
Uredite vodič i preuzmite QR kod za ispis: ${app}
${magnets}
Vodič možete uređivati kad god želite, a promjene se vide gostima u roku od minute.

—

Thank you for your payment! Your guide "${name}" is live.

Guest guide: ${guide}
Edit your guide and download the printable QR code: ${app}
${magnets}
You can edit the guide whenever you like; guests see changes within a minute.
`,
  )
}
