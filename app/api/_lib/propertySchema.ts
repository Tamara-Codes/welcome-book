import { z } from 'zod'
import { isValidPhoneNumber } from 'libphonenumber-js/min'
import { LANGS } from './languages.js'
import { TOWNS } from './registry.js'

/* ============================================================================
 *  What an owner may save. Mirrors the `Property` type in
 *  src/data/content.ts, but only the fields the owner app edits — anything
 *  else is stripped. Guests' browsers render this, so every link is checked
 *  to be http(s) and every text has a length cap.
 * ========================================================================== */

const text = (max: number) => z.string().trim().max(max)
const localized = (max: number) =>
  z.object(Object.fromEntries(LANGS.map((l) => [l, text(max).optional()])) as Record<(typeof LANGS)[number], z.ZodOptional<z.ZodString>>)
const httpUrl = z
  .string()
  .trim()
  .max(500)
  .refine((u) => /^https:\/\//i.test(u) || /^http:\/\//i.test(u), 'must be an http(s) link')
const time = z.string().trim().regex(/^([01]?\d|2[0-3]):[0-5]\d$/).or(z.literal(''))

/** A link to Google Maps (full link, share link or goo.gl short link). */
const GOOGLE_MAPS = /^https:\/\/((www\.)?google\.[a-z.]+\/maps|maps\.google\.[a-z.]+|maps\.app\.goo\.gl|goo\.gl\/maps|g\.co\/kgs|g\.page)(\/|\?|$)/i
// The owner app only accepts Google Maps links; plain addresses saved earlier still pass.
const mapsLink = text(500).refine((v) => GOOGLE_MAPS.test(v) || !/^[a-z][a-z0-9+.-]*:/i.test(v), 'must be a Google Maps link')
const ownPlace = z.object({
  id: text(40).min(1),
  name: text(80).min(2),
  category: text(30),
  description: localized(600),
  maps: mapsLink.optional(),
})
const ownContact = z.object({
  id: text(40).min(1),
  labelKey: text(40),
  label: text(80).min(2),
  phone: text(40).optional(),
  maps: mapsLink.optional(),
  icon: z.literal('phone'),
})

export const PropertyInput = z.object({
  island: z.string().refine((id) => TOWNS.some((t) => t.id === id), 'unknown town'),
  property: z.object({
    name: text(80).min(2),
    town: text(80).optional(),
    tagline: localized(300),
    intro: localized(1500).optional(),
  }),
  host: z.object({
    name: text(80),
    phone: text(40),
    // One number for calls and WhatsApp: digits with country code, a real number when set.
    whatsapp: z
      .string()
      .trim()
      .regex(/^\d{0,20}$/, 'digits only')
      .refine((d) => d === '' || isValidPhoneNumber(`+${d}`), 'invalid phone number'),
    email: z.string().trim().max(120).email().or(z.literal('')),
    note: localized(300).optional(),
  }),
  apartmentInfo: z.object({
    wifi: z.object({ network: text(80), password: text(80) }),
    checkIn: time.optional(),
    checkOut: time.optional(),
    parking: localized(800).optional(),
    trash: localized(800),
    ac: localized(800),
    quietHours: localized(300).optional(),
    houseRules: z.array(localized(500)).max(40),
  }),
  /** The guide has no apartments page; always stored empty. */
  apartments: z.array(z.unknown()).max(50).default([]).transform(() => [] as never[]),
  reviews: z.array(z.object({ id: text(40), label: text(40), url: httpUrl })).max(6).optional(),
  hiddenSections: z.array(z.enum(['restaurants', 'beaches', 'activities', 'shops', 'ferry'])).optional(),
  exclude: z.array(text(80)).max(500).optional(),
  hostFirst: z.boolean().optional(),
  /** The owner's own places, shown after the town's. */
  extra: z
    .object({
      restaurants: z.array(ownPlace).max(30).optional(),
      beaches: z.array(ownPlace).max(30).optional(),
      activities: z.array(ownPlace).max(30).optional(),
      shops: z.array(ownPlace).max(30).optional(),
      contacts: z.array(ownContact).max(30).optional(),
    })
    .optional(),
})

export type PropertyInput = z.infer<typeof PropertyInput>
