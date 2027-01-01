import { paymentsEnabled } from './stripe.js'
import type { schema } from './db.js'

/** A guide row as the owner app sees it. */
export function toClient(row: typeof schema.property.$inferSelect) {
  return {
    id: row.id,
    slug: row.slug,
    status: row.status,
    subStatus: row.subStatus,
    paidUntil: row.paidUntil,
    /** False until the Stripe keys are set: the publish button shows "coming soon". */
    paymentsEnabled: paymentsEnabled(),
    sourceLang: row.sourceLang,
    data: row.data,
    cardStatus: row.cardStatus,
    cardQuantity: row.cardQuantity,
    cardDelivery: row.cardDelivery,
    updatedAt: row.updatedAt,
    publishedAt: row.publishedAt,
  }
}
