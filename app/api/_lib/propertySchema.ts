import { z } from 'zod'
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

const apartment = z.object({
  id: text(40).min(1),
  name: z.union([text(80), localized(80)]),
  capacity: z.number().int().min(1).max(50),
  bedrooms: z.number().int().min(0).max(20),
  amenities: z.array(text(40)).max(30),
  description: localized(1200),
  prices: z
    .array(z.object({ season: z.enum(['mayJune', 'julyAugust', 'september']), pricePerNight: z.number().min(0).max(100000) }))
    .max(3),
  priceFrom: z.number().min(0).max(100000).optional(),
  cleaningFee: z.number().min(0).max(100000),
  image: httpUrl.optional(),
  gradient: text(80),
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
    whatsapp: z.string().trim().regex(/^\d{0,20}$/, 'digits only'),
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
  apartments: z.array(apartment).max(30),
  reviews: z.array(z.object({ id: text(40), label: text(40), url: httpUrl })).max(6).optional(),
  hiddenSections: z.array(z.enum(['restaurants', 'beaches', 'activities', 'shops', 'ferry'])).optional(),
  exclude: z.array(text(80)).max(500).optional(),
  hostFirst: z.boolean().optional(),
})

export type PropertyInput = z.infer<typeof PropertyInput>
