import { authReady } from './authClient'
import type { Property } from '../data/content'
import type { Lang } from '../i18n/types'

/** One owner guide as the owner app sees it. */
export interface OwnerProperty {
  id: string
  slug: string
  status: 'draft' | 'live' | 'paused'
  subStatus: string
  paidUntil: string | null
  paymentsEnabled?: boolean
  data: Property
  updatedAt: string
}

/** Full detail of one guide, for the editor. */
export interface OwnerPropertyDetail extends OwnerProperty {
  sourceLang: Lang
  cardStatus: 'none' | 'requested' | 'ordered' | 'sent'
  cardQuantity: number
  cardDelivery: string | null
  publishedAt: string | null
}

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
  ) {
    super(code)
  }
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  await authReady()
  const res = await fetch(`/api/${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
    credentials: 'same-origin',
  })
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new ApiError(res.status, (body as { error?: string }).error ?? 'error')
  return body as T
}

const justCreated = new Map<string, OwnerPropertyDetail>()

export const api = {
  listProperties: () => call<{ properties: OwnerProperty[] }>('owner/properties').then((r) => r.properties),
  createProperty: (input: { name: string; island: string; slug: string; apartments: number }) =>
    call<OwnerPropertyDetail>('owner/properties', { method: 'POST', body: JSON.stringify(input) }).then((r) => {
      justCreated.set(r.id, r) // the editor opens with this: no second round trip
      return r
    }),
  getProperty: (id: string) => {
    const fresh = justCreated.get(id)
    if (fresh) {
      justCreated.delete(id)
      return Promise.resolve(fresh)
    }
    return call<OwnerPropertyDetail>(`owner/property?id=${id}`)
  },
  saveProperty: (id: string, data: Property, sourceLang: Lang, magnets?: { apartments: number; boxNow: string }) =>
    call<OwnerPropertyDetail & { translationPending: boolean; published: boolean }>(`owner/property?id=${id}`, {
      method: 'PUT',
      body: JSON.stringify({ data, sourceLang, ...magnets }),
    }),
  checkout: (id: string) => call<{ url: string }>('owner/checkout', { method: 'POST', body: JSON.stringify({ id }) }),
  confirmPayment: (id: string, sessionId: string) =>
    call<{ paid: boolean }>('owner/confirm', { method: 'POST', body: JSON.stringify({ id, sessionId }) }),
  requestCard: (id: string, quantity: number, delivery: string) =>
    call<{ cardStatus: string }>('owner/card', { method: 'POST', body: JSON.stringify({ id, quantity, delivery }) }),
  checkSlug: (q: { slug?: string; name?: string }) =>
    call<{ slug: string; ok: boolean; reason?: 'invalid' | 'taken' }>(
      `owner/slug?${new URLSearchParams(q as Record<string, string>).toString()}`,
    ),
}
