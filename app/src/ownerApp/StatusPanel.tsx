import { useEffect, useState } from 'react'
import { guideUrl } from '../product'
import { api, type OwnerPropertyDetail } from './api'
import { ErrorNote } from './Shell'
import { ownerLang, t } from './i18n'

/**
 * Top-of-editor card: pay and go live (draft), guide link + subscription
 * (live), or renew (paused). After Stripe Checkout returns with ?paid=1 it
 * polls until the webhook has published the guide.
 */
export function StatusPanel({ row, dirty, onRefresh, children }: {
  row: OwnerPropertyDetail
  dirty: boolean
  onRefresh: () => Promise<OwnerPropertyDetail>
  /** Extra content for live guides (QR downloads). */
  children?: React.ReactNode
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [waiting, setWaiting] = useState(() => new URLSearchParams(window.location.search).has('paid') && row.status !== 'live')

  useEffect(() => {
    if (!waiting) return
    let tries = 0
    const timer = window.setInterval(async () => {
      tries++
      const r = await onRefresh().catch(() => null)
      if (r?.status === 'live' || tries > 20) {
        window.clearInterval(timer)
        setWaiting(false)
        window.history.replaceState(null, '', window.location.pathname)
      }
    }, 2000)
    return () => window.clearInterval(timer)
  }, [waiting, onRefresh])

  async function go(kind: 'checkout' | 'portal') {
    setBusy(true)
    setError(null)
    try {
      const { url } = kind === 'checkout' ? await api.checkout(row.id) : await api.portal(row.id)
      window.location.href = url
    } catch {
      setError(t('genericError'))
      setBusy(false)
    }
  }

  if (waiting) return <div className="card mt-4 p-5 text-sm font-semibold text-sea-800">⏳ {t('payProcessing')}</div>

  if (row.status === 'live') {
    const url = guideUrl(row.slug)
    return (
      <div className="card mt-4 space-y-3 border-emerald-200 p-5">
        <h2 className="font-display text-lg font-bold text-emerald-800">✓ {t('liveTitle')}</h2>
        <a className="block break-all font-mono text-sm text-sea-700 underline" href={url} target="_blank" rel="noreferrer">{url}</a>
        {row.paidUntil && (
          <p className="text-xs text-slate-500">
            {t('liveUntil')} {new Date(row.paidUntil).toLocaleDateString(ownerLang === 'hr' ? 'hr-HR' : 'en-GB')}
          </p>
        )}
        {children}
        {row.subStatus !== 'none' && (
          <button className="btn-sand" disabled={busy} onClick={() => go('portal')}>{t('manageSub')}</button>
        )}
        <ErrorNote text={error} />
      </div>
    )
  }

  const paused = row.status === 'paused'
  return (
    <div className={`card mt-4 space-y-3 p-5 ${paused ? 'border-amber-200' : ''}`}>
      <h2 className="font-display text-lg font-bold text-sea-800">{paused ? t('pausedTitle') : t('payTitle')}</h2>
      <p className="text-sm text-slate-600">{paused ? t('pausedLead') : t('payLead')}</p>
      <button className="btn-accent w-full" disabled={busy || dirty} onClick={() => go('checkout')}>
        {paused ? t('renewButton') : t('payButton')}
      </button>
      {dirty && <p className="text-xs text-slate-500">{t('payFirstSave')}</p>}
      <ErrorNote text={error} />
    </div>
  )
}
