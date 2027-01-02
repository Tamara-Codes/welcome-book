import { useEffect, useState } from 'react'
import { cardPdf, download, qrPngDataUrl, qrSvg } from './qr'
import { t } from './i18n'

/** QR preview + download buttons. Shared by the owner editor and /admin. */
export function QrDownloads({ slug, name, compact = false }: { slug: string; name: string; compact?: boolean }) {
  const [preview, setPreview] = useState<string>('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!compact) qrPngDataUrl(slug, 300).then(setPreview)
  }, [slug, compact])

  async function run(kind: 'png' | 'svg' | 'a6' | 'a4x4') {
    setBusy(true)
    try {
      if (kind === 'png') download(await qrPngDataUrl(slug), `${slug}-qr.png`, 'image/png')
      else if (kind === 'svg') download(new TextEncoder().encode(await qrSvg(slug)), `${slug}-qr.svg`, 'image/svg+xml')
      else download(await cardPdf(slug, name, kind), `${slug}-${kind === 'a6' ? 'card-A6' : 'cards-A4'}.pdf`, 'application/pdf')
    } finally {
      setBusy(false)
    }
  }

  const btn = compact ? 'rounded-lg bg-sea-50 px-2 py-1 text-xs font-semibold text-sea-700 hover:bg-sea-100' : 'btn-soft'
  return (
    <div className={compact ? 'flex flex-wrap gap-1' : 'space-y-3'}>
      {!compact && preview && <img src={preview} alt="QR" className="h-32 w-32 rounded-lg border border-slate-200" />}
      {!compact && <p className="text-sm text-slate-600">{t('qrLead')}</p>}
      <div className="flex flex-wrap gap-2">
        <button className={btn} disabled={busy} onClick={() => run('a4x4')}>{t('qrPdfA4')}</button>
        <button className={btn} disabled={busy} onClick={() => run('a6')}>{t('qrPdfA6')}</button>
        <button className={btn} disabled={busy} onClick={() => run('png')}>PNG</button>
        <button className={btn} disabled={busy} onClick={() => run('svg')}>SVG</button>
      </div>
    </div>
  )
}
