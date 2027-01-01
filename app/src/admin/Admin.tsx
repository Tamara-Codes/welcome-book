import { useCallback, useEffect, useState } from 'react'
import { guideUrl } from '../product'
import { useSession } from '../ownerApp/authClient'
import { AuthScreen } from '../ownerApp/AuthScreens'
import { QrDownloads } from '../ownerApp/QrDownloads'
import { ErrorNote, Shell } from '../ownerApp/Shell'

/* ============================================================================
 *  🛠️  ADMIN — /admin (the API checks ADMIN_EMAILS)
 *  Every owner guide, newest first: who, status, payment, QR magnet orders,
 *  QR downloads for the printer, and manual go-live / pause.
 *  English only — internal page.
 * ========================================================================== */

interface AdminRow {
  id: string
  slug: string
  name: string
  island: string
  status: 'draft' | 'live' | 'paused'
  subStatus: string
  paidUntil: string | null
  paymentNote: string | null
  cardStatus: 'none' | 'requested' | 'ordered' | 'sent'
  cardQuantity: number
  cardDelivery: string | null
  createdAt: string
  publishedAt: string | null
  ownerName: string
  ownerEmail: string
  ownerTemporary: boolean | null
}

type Filter = 'all' | 'cards' | 'live' | 'draft' | 'renewal'

const date = (s: string | null) => (s ? new Date(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—')
const soon = (s: string | null) => !!s && new Date(s).getTime() - Date.now() < 30 * 86400_000

async function post(body: unknown) {
  const res = await fetch('/api/admin/properties', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  if (!res.ok) throw new Error(String(res.status))
}

export default function Admin() {
  const { data: session, isPending } = useSession()
  const [rows, setRows] = useState<AdminRow[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState<Filter>('all')

  const load = useCallback(async () => {
    const res = await fetch('/api/admin/properties')
    if (res.status === 403) return setError('This account is not an admin (add its email to ADMIN_EMAILS).')
    if (!res.ok) return setError('Could not load guides.')
    setError(null)
    setRows(((await res.json()) as { properties: AdminRow[] }).properties)
  }, [])

  useEffect(() => {
    if (session) load()
  }, [session, load])

  if (isPending) return null
  if (!session) return <AuthScreen initial="signin" />

  async function act(body: unknown, confirmText?: string) {
    if (confirmText && !window.confirm(confirmText)) return
    try {
      await post(body)
      await load()
    } catch {
      setError('That action failed.')
    }
  }

  const shown = (rows ?? []).filter((r) =>
    filter === 'all' ? true
    : filter === 'cards' ? r.cardStatus === 'requested' || r.cardStatus === 'ordered'
    : filter === 'renewal' ? r.status === 'live' && soon(r.paidUntil)
    : r.status === filter,
  )
  const count = (f: Filter) => (rows ?? []).filter((r) =>
    f === 'cards' ? r.cardStatus === 'requested' || r.cardStatus === 'ordered' : f === 'renewal' ? r.status === 'live' && soon(r.paidUntil) : f === 'all' || r.status === f,
  ).length

  return (
    <Shell signedIn wide>
      <h1 className="section-title">Owners</h1>
      <div className="mt-3 flex flex-wrap gap-2">
        {(['all', 'cards', 'live', 'draft', 'renewal'] as Filter[]).map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={`rounded-full px-3 py-1 text-sm font-semibold ${filter === f ? 'bg-sea-600 text-white' : 'bg-white text-slate-600'}`}>
            {{ all: 'All', cards: 'Magnets to send', live: 'Live', draft: 'Drafts (unpaid)', renewal: 'Expiring in 30 days' }[f]} ({count(f)})
          </button>
        ))}
      </div>
      <div className="mt-4 space-y-3">
        <ErrorNote text={error} />
        {!rows && !error && <p className="text-sm text-slate-500">Loading…</p>}
        {rows && shown.length === 0 && <p className="text-sm text-slate-500">Nothing here.</p>}
        {shown.map((r) => (
          <div key={r.id} className="card grid gap-3 p-4 md:grid-cols-[1.3fr_1fr_1.2fr]">
            <div className="min-w-0">
              <div className="font-bold text-slate-800">{r.name}</div>
              <a className="break-all font-mono text-xs text-sea-700 underline" href={guideUrl(r.slug)} target="_blank" rel="noreferrer">/{r.slug}</a>
              <div className="mt-1 text-sm text-slate-600">
                {r.ownerTemporary ? <span className="italic">Temporary account (not signed up yet)</span> : <>{r.ownerName} · <a className="underline" href={`mailto:${r.ownerEmail}`}>{r.ownerEmail}</a></>}
              </div>
              <div className="text-xs text-slate-500">{r.island} · signed up {date(r.createdAt)}</div>
            </div>
            <div className="text-sm">
              <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${r.status === 'live' ? 'bg-emerald-50 text-emerald-700' : r.status === 'paused' ? 'bg-amber-50 text-amber-700' : 'bg-sand-100 text-slate-600'}`}>
                {r.status}
              </span>
              <div className="mt-1 text-xs text-slate-600">Payment: {{ paid: 'Stripe', publishing: 'Stripe, publishing not finished', refunded: 'refunded', manual: 'by hand', none: 'none' }[r.subStatus] ?? r.subStatus}</div>
              <div className={`text-xs ${soon(r.paidUntil) ? 'font-semibold text-amber-700' : 'text-slate-600'}`}>Paid until: {date(r.paidUntil)}</div>
              {r.paymentNote && <div className="text-xs text-slate-500">Note: {r.paymentNote}</div>}
              <div className="mt-2 flex flex-wrap gap-1">
                {r.status !== 'live' && (
                  <button className="rounded-lg bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700" onClick={() => {
                    const note = window.prompt('Go live by hand for 12 months. Payment note (e.g. "invoice 2027-004, bank transfer"):')
                    if (note !== null) act({ id: r.id, action: 'golive', note })
                  }}>Go live by hand</button>
                )}
                {r.status === 'live' && (
                  <button className="rounded-lg bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-700" onClick={() => act({ id: r.id, action: 'pause' }, `Pause /${r.slug}? Guests will see "unavailable".`)}>Pause</button>
                )}
              </div>
            </div>
            <div className="text-sm">
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">QR magnets: {r.cardStatus}{r.cardStatus !== 'none' && ` · ${r.cardQuantity} pcs`}</div>
              {r.cardDelivery && <div className="mt-1 whitespace-pre-line text-xs text-slate-700">{r.cardDelivery}</div>}
              <div className="mt-2 flex flex-wrap gap-1">
                {r.cardStatus === 'requested' && <button className="rounded-lg bg-sea-600 px-2 py-1 text-xs font-semibold text-white" onClick={() => act({ id: r.id, action: 'card', cardStatus: 'ordered' })}>Mark ordered</button>}
                {(r.cardStatus === 'requested' || r.cardStatus === 'ordered') && <button className="rounded-lg bg-sea-600 px-2 py-1 text-xs font-semibold text-white" onClick={() => act({ id: r.id, action: 'card', cardStatus: 'sent' })}>Mark sent</button>}
              </div>
              <div className="mt-2"><QrDownloads slug={r.slug} name={r.name} compact /></div>
            </div>
          </div>
        ))}
      </div>
    </Shell>
  )
}
