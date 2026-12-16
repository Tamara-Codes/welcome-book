import type { VercelRequest, VercelResponse } from '@vercel/node'
import { and, eq, isNotNull, lt, lte } from 'drizzle-orm'
import { db, schema } from '../_lib/db.js'
import { sendEmail } from '../_lib/email.js'
import { pause } from '../_lib/golive.js'
import { notifyAdmin } from '../_lib/notify.js'
import { originOf } from '../_lib/stripe.js'

/* ============================================================================
 *  ⏰  DAILY EXPIRY RUN (Vercel Cron, see vercel.json)
 * ----------------------------------------------------------------------------
 *  Payments are one year, no auto-renewal. Every day this:
 *    - emails the owner 30 and 7 days before the year ends, with a link to
 *      pay for the next year;
 *    - pauses the guide when the year has ended, and emails the owner.
 *  Each email is sent once per paid year (property.reminder_sent).
 *  It also deletes temporary (never signed-up) accounts older than 14 days,
 *  with their drafts, so unused web addresses free up.
 *  Safe to run more than once a day. If CRON_SECRET is set, Vercel sends it
 *  as a Bearer token and anything without it is refused.
 * ========================================================================== */

const DAY = 86_400_000

type Stage = '30' | '7' | 'expired'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const secret = process.env.CRON_SECRET
  if (secret && req.headers.authorization !== `Bearer ${secret}`) return res.status(401).json({ error: 'unauthorized' })

  const now = new Date()
  const horizon = new Date(now.getTime() + 30 * DAY)
  const rows = await db
    .select({ property: schema.property, email: schema.user.email })
    .from(schema.property)
    .innerJoin(schema.user, eq(schema.user.id, schema.property.ownerId))
    .where(and(eq(schema.property.status, 'live'), isNotNull(schema.property.paidUntil), lte(schema.property.paidUntil, horizon)))

  const link = (id: string) => `${originOf(req.headers)}/app/guide/${id}`
  const done: string[] = []
  for (const { property: row, email } of rows) {
    const until = row.paidUntil as Date
    const daysLeft = (until.getTime() - now.getTime()) / DAY
    const stage: Stage | null =
      daysLeft <= 0 ? 'expired' : daysLeft <= 7 ? (row.reminderSent === '7' ? null : '7') : row.reminderSent ? null : '30'
    if (!stage) continue
    try {
      if (stage === 'expired') {
        await pause(row, { reminderSent: 'expired' })
        await notifyAdmin(`⏸ Guide paused, year ended: /${row.slug}`)
      } else {
        await db.update(schema.property).set({ reminderSent: stage }).where(eq(schema.property.id, row.id))
      }
      const name = (row.data as { property?: { name?: string } }).property?.name ?? row.slug
      await sendEmail(email, ...reminder(stage, name, until, link(row.id)))
      done.push(`${row.slug}:${stage}`)
    } catch (err) {
      console.error('expiry run failed for', row.slug, err)
    }
  }
  const stale = new Date(now.getTime() - 14 * DAY)
  const removed = await db
    .delete(schema.user)
    .where(and(eq(schema.user.isAnonymous, true), lt(schema.user.createdAt, stale)))
    .returning({ id: schema.user.id })
  return res.status(200).json({ ok: true, done, removedTemporary: removed.length })
}

/** Subject and body, Croatian first then English. */
function reminder(stage: Stage, name: string, until: Date, link: string): [string, string] {
  const hr = until.toLocaleDateString('hr-HR')
  const en = until.toLocaleDateString('en-GB')
  if (stage === 'expired') {
    return [
      `Vodič "${name}" je pauziran / Your guide is paused`,
      `Plaćena godina za vodič "${name}" je istekla ${hr}, pa ga gosti više ne vide. Platite iduću godinu i vodič se odmah vraća:\n${link}\n\n` +
        `The paid year for "${name}" ended on ${en}, so guests can no longer see it. Pay for the next year and it comes straight back:\n${link}`,
    ]
  }
  return [
    `Vodič "${name}" vrijedi do ${hr} / Your guide is paid until ${en}`,
    `Plaćena godina za vodič "${name}" ističe ${hr} Nema automatske naplate. Ako želite da vodič ostane dostupan gostima, platite iduću godinu ovdje:\n${link}\n\n` +
      `The paid year for "${name}" ends on ${en}. Nothing renews automatically. To keep the guide available to guests, pay for the next year here:\n${link}`,
  ]
}
