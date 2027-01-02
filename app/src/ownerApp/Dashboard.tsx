import { useEffect, useState } from 'react'
import { guideUrl } from '../product'
import { api, type OwnerProperty } from './api'
import { navigate } from './nav'
import { ErrorNote, Shell } from './Shell'
import { t } from './i18n'

const statusLabel = { draft: 'statusDraft', live: 'statusLive', paused: 'statusPaused' } as const
const statusStyle = {
  draft: 'bg-shell-100 text-slate-600',
  live: 'bg-emerald-50 text-emerald-700',
  paused: 'bg-amber-50 text-amber-700',
} as const

/** /app — the owner's guides. Sends a brand-new owner straight to "New guide". */
export function Dashboard() {
  const [guides, setGuides] = useState<OwnerProperty[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api
      .listProperties()
      .then((list) => {
        if (list.length === 0) navigate('new')
        else setGuides(list)
      })
      .catch(() => setError(t('genericError')))
  }, [])

  return (
    <Shell signedIn>
      <div className="flex items-center justify-between">
        <h1 className="section-title">{t('myGuides')}</h1>
        <button className="btn-soft" onClick={() => navigate('new')}>+ {t('newGuide')}</button>
      </div>
      <div className="mt-4 space-y-3">
        <ErrorNote text={error} />
        {!guides && !error && <p className="text-sm text-slate-500">{t('loading')}</p>}
        {guides?.length === 0 && <p className="text-sm text-slate-500">{t('noGuides')}</p>}
        {guides?.map((g) => (
          <div key={g.id} className="card flex items-center justify-between gap-3 p-4">
            <div className="min-w-0">
              <div className="truncate font-bold text-slate-800">{g.data.property.name}</div>
              <div className="truncate font-mono text-xs text-slate-500">{guideUrl(g.slug).replace(/^https?:\/\//, '')}</div>
              <span className={`mt-2 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusStyle[g.status]}`}>
                {t(statusLabel[g.status])}
              </span>
            </div>
            <button className="btn-primary shrink-0" onClick={() => navigate(`guide/${g.id}`)}>{t('edit')}</button>
          </div>
        ))}
      </div>
    </Shell>
  )
}
