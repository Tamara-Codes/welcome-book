import { useState } from 'react'
import { api, type OwnerPropertyDetail } from './api'
import { ErrorNote, Field } from './Shell'
import { t } from './i18n'

/** Optional printed QR card: the owner leaves an address or Box Now locker. */
export function CardRequest({ row, onDone }: { row: OwnerPropertyDetail; onDone: () => void }) {
  const [delivery, setDelivery] = useState(row.cardDelivery ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (row.cardStatus === 'requested') return <p className="text-sm text-emerald-700">✓ {t('cardRequested')}</p>
  if (row.cardStatus === 'ordered') return <p className="text-sm text-emerald-700">✓ {t('cardOrdered')}</p>
  if (row.cardStatus === 'sent') return <p className="text-sm text-emerald-700">✓ {t('cardSent')}</p>

  return (
    <div className="space-y-2 rounded-xl bg-sand-50 p-4">
      <h3 className="font-semibold text-slate-800">{t('cardTitle')}</h3>
      <p className="text-sm text-slate-600">{t('cardLead')}</p>
      <Field label={t('cardDelivery')}>
        <textarea className="input" rows={3} value={delivery} onChange={(e) => setDelivery(e.target.value)} />
      </Field>
      <ErrorNote text={error} />
      <button
        className="btn-soft"
        disabled={busy || delivery.trim().length < 5}
        onClick={async () => {
          setBusy(true)
          setError(null)
          try {
            await api.requestCard(row.id, delivery)
            onDone()
          } catch {
            setError(t('genericError'))
          } finally {
            setBusy(false)
          }
        }}
      >
        {t('cardRequest')}
      </button>
    </div>
  )
}
