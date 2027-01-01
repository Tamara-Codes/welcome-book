import { and, eq } from 'drizzle-orm'
import { db, schema } from './db.js'
import { isLang } from './languages.js'
import { pauseGuide, publishGuide } from './publish.js'
import { notifyAdmin } from './notify.js'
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
    // Once only, even if the webhook and the owner's return from Stripe publish at the same moment.
    const [ordered] = await db
      .update(schema.property)
      .set({ cardStatus: 'requested' })
      .where(and(eq(schema.property.id, row.id), eq(schema.property.cardStatus, 'none')))
      .returning({ id: schema.property.id })
    if (ordered) await notifyAdmin(`🧲 ${row.cardQuantity} QR magnet(s) for /${row.slug}, BOX NOW:\n${row.cardDelivery}`)
  }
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
