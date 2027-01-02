import { useEffect, useState } from 'react'
import { guideUrl } from '../product'
import { api, type OwnerPropertyDetail } from './api'
import { useIsTemporary } from './authClient'
import { navigate } from './nav'
import { ErrorNote } from './Shell'
import { ownerLang, t } from './i18n'

/** Owners may buy the next year in the last 60 days (matches RENEW_WINDOW_DAYS in api/_lib/stripe.ts). */
const RENEW_WINDOW_MS = 60 * 86_400_000

/**
 * Top-of-editor card: pay for a year and go live (draft), guide link and
 * paid-until date (live, with "pay another year" near the end), or pay
 * again (paused). After Stripe Checkout returns with ?paid=1 it
 * polls until the webhook has published the guide.
 */
export function StatusPanel({ row, dirty, onRefresh, children }: {
  row: OwnerPropertyDetail
  dirty: boolean
  onRefresh: () => Promise<OwnerPropertyDetail>
  /** Extra content for live guides (QR downloads). */
  children?: React.ReactNode
}) {
  const temporary = useIsTemporary()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // After paying, wait until the webhook has published the guide (or added the year).
  const [waiting, setWaiting] = useState(() => {
    if (!new URLSearchParams(window.location.search).has('paid')) return false
    return row.status !== 'live' || !row.paidUntil || new Date(row.paidUntil).getTime() - Date.now() <= RENEW_WINDOW_MS
  })
  const [startUntil] = useState(row.paidUntil)

  useEffect(() => {
    if (!waiting) return
    let tries = 0
    const timer = window.setInterval(async () => {
      tries++
      const r = await onRefresh().catch(() => null)
      if ((r?.status === 'live' && r.paidUntil !== startUntil) || tries > 20) {
        window.clearInterval(timer)
        setWaiting(false)
        window.history.replaceState(null, '', window.location.pathname)
      }
    }, 2000)
    return () => window.clearInterval(timer)
  }, [waiting, onRefresh, startUntil])

  async function pay() {
    setBusy(true)
    setError(null)
    try {
      const { url } = await api.checkout(row.id)
      window.location.href = url
    } catch {
      setError(t('genericError'))
      setBusy(false)
    }
  }

  if (waiting) return <div className="card mt-4 p-5 text-sm font-semibold text-sea-800">⏳ {t('payProcessing')}</div>

  if (row.status === 'live') {
    const url = guideUrl(row.slug)
    const canExtend = row.paymentsEnabled !== false && (!row.paidUntil || new Date(row.paidUntil).getTime() - Date.now() <= RENEW_WINDOW_MS)
    return (
      <div className="card mt-4 space-y-3 border-emerald-200 p-5">
        <h2 className="font-display text-lg font-bold text-emerald-800">✓ {t('liveTitle')}</h2>
        <a className="block break-all font-mono text-sm text-sea-700 underline" href={url} target="_blank" rel="noreferrer">{url}</a>
        {row.paidUntil && (
          <p className={`text-sm ${canExtend ? 'font-semibold text-amber-700' : 'text-slate-600'}`}>
            {t('liveUntil')} {new Date(row.paidUntil).toLocaleDateString(ownerLang === 'hr' ? 'hr-HR' : 'en-GB')}
            <span className="block text-xs font-normal text-slate-500">{t('noAutoRenew')}</span>
          </p>
        )}
        {canExtend && (
          <div className="space-y-1">
            <button className="btn-ink w-full" disabled={busy} onClick={pay}>{t('extendButton')}</button>
            <p className="text-xs text-slate-500">{t('extendLead')}</p>
          </div>
        )}
        {children}
        <ErrorNote text={error} />
      </div>
    )
  }

  const paused = row.status === 'paused'
  if (temporary) {
    return (
      <div className="card mt-4 space-y-3 p-5">
        <h2 className="font-display text-lg font-bold text-sea-800">{t('payTitle')}</h2>
        <ul className="space-y-1.5 text-sm text-slate-700">
          {(['payPerk1', 'payPerk2', 'payPerk3'] as const).map((k) => (
            <li key={k} className="flex items-center gap-2"><span className="text-sea-600">✓</span>{t(k)}</li>
          ))}
        </ul>
        <p className="text-xs text-slate-500">{t('payLead')}</p>
        <button className="btn-primary w-full" onClick={() => navigate(`save?back=${encodeURIComponent(window.location.pathname)}`)}>
          {t('saveAccount')}
        </button>
        <p className="text-xs text-slate-500">{t('claimToPublish')}</p>
      </div>
    )
  }
  return (
    <div className={`card mt-4 space-y-3 p-5 ${paused ? 'border-amber-200' : ''}`}>
      <h2 className="font-display text-lg font-bold text-sea-800">{paused ? t('pausedTitle') : t('payTitle')}</h2>
      {paused ? <p className="text-sm text-slate-600">{t('pausedLead')}</p> : (
        <>
        <ul className="space-y-1.5 text-sm text-slate-700">
          {(['payPerk1', 'payPerk2', 'payPerk3'] as const).map((k) => (
            <li key={k} className="flex items-center gap-2"><span className="text-sea-600">✓</span>{t(k)}</li>
          ))}
        </ul>
        <p className="text-xs text-slate-500">{t('payLead')}</p>
        </>
      )}
      <button className="btn-ink w-full" disabled={busy || dirty || row.paymentsEnabled === false} onClick={pay}>
        {paused ? t('renewButton') : t('payButton')}
      </button>
      {dirty && row.paymentsEnabled !== false && <p className="text-xs text-slate-500">{t('payFirstSave')}</p>}
      <ErrorNote text={error} />
    </div>
  )
}
