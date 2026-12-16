import { useState } from 'react'
import { api, type OwnerPropertyDetail } from './api'
import { ErrorNote, Field } from './Shell'
import { t } from './i18n'

/** Free QR fridge magnets, one per apartment: the owner gives a count and an address or Box Now locker. */
export function CardRequest({ row, onDone }: { row: OwnerPropertyDetail; onDone: () => void }) {
  const [quantity, setQuantity] = useState(row.cardQuantity || 1)
  const [delivery, setDelivery] = useState(row.cardDelivery ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (row.cardStatus === 'requested') return <p className="text-sm text-emerald-700">✓ {t('cardRequested')}</p>
  if (row.cardStatus === 'ordered') return <p className="text-sm text-emerald-700">✓ {t('cardOrdered')}</p>
  if (row.cardStatus === 'sent') return <p className="text-sm text-emerald-700">✓ {t('cardSent')}</p>

  return (
    <div className="space-y-3 rounded-xl bg-shell-100 p-4">
      <h3 className="font-semibold text-slate-800">🧲 {t('cardTitle')}</h3>
      <p className="text-sm text-slate-600">{t('cardLead')}</p>
      <Field label={t('cardQuantity')}>
        <input className="input w-28" type="number" min={1} max={30} value={quantity} onChange={(e) => setQuantity(Math.min(30, Math.max(1, Number(e.target.value) || 1)))} />
      </Field>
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
            await api.requestCard(row.id, quantity, delivery)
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
