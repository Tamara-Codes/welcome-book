import QRCode from 'qrcode'
import { PDFDocument } from 'pdf-lib'
import { guideUrl, PRODUCT_NAME } from '../product'

/* ============================================================================
 *  🔳  QR codes & printable cards — generated in the browser, nothing stored.
 *  Used by the owner (right after payment) and by the admin on /admin (for the
 *  printer). The card is drawn on a canvas so any character prints, then
 *  wrapped in a PDF at real paper size.
 * ========================================================================== */

const SEA = '#0c4a6e'

const SCAN_LINES = [
  'Scan for your guest guide',
  'Skenirajte za vodič za goste',
  'Scannen für Ihren Gästeführer',
  'Scansiona per la guida degli ospiti',
]

export async function qrSvg(slug: string): Promise<string> {
  return QRCode.toString(guideUrl(slug), { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: SEA } })
}

export async function qrPngDataUrl(slug: string, size = 1200): Promise<string> {
  return QRCode.toDataURL(guideUrl(slug), { width: size, margin: 1, errorCorrectionLevel: 'M', color: { dark: SEA } })
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

/** A6 portrait card (105 × 148 mm) at 300 dpi, as PNG bytes. */
async function cardPng(slug: string, name: string): Promise<Uint8Array> {
  const W = 1240
  const H = 1748
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  await document.fonts?.ready

  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = '#fbf7ef'
  ctx.fillRect(0, 0, W, 260)

  ctx.textAlign = 'center'
  ctx.fillStyle = SEA
  ctx.font = 'bold 72px "Baloo 2", "Nunito Sans", system-ui, sans-serif'
  ctx.fillText(fit(ctx, name, W - 140), W / 2, 150)
  ctx.font = '600 40px "Nunito Sans", system-ui, sans-serif'
  ctx.fillStyle = '#64748b'
  ctx.fillText('Wi-Fi · Info · Beaches · Restaurants', W / 2, 215)

  const qr = await loadImage(await qrPngDataUrl(slug, 900))
  ctx.drawImage(qr, (W - 900) / 2, 330, 900, 900)

  ctx.fillStyle = SEA
  ctx.font = 'bold 54px "Nunito Sans", system-ui, sans-serif'
  ctx.fillText(SCAN_LINES[0], W / 2, 1340)
  ctx.font = '500 40px "Nunito Sans", system-ui, sans-serif'
  ctx.fillStyle = '#334155'
  SCAN_LINES.slice(1).forEach((line, i) => ctx.fillText(line, W / 2, 1410 + i * 58))

  ctx.font = '500 32px ui-monospace, monospace'
  ctx.fillStyle = '#94a3b8'
  ctx.fillText(guideUrl(slug).replace(/^https?:\/\//, ''), W / 2, 1640)
  ctx.font = '600 28px "Nunito Sans", system-ui, sans-serif'
  ctx.fillText(PRODUCT_NAME, W / 2, 1690)

  const blob = await new Promise<Blob>((r) => canvas.toBlob((b) => r(b!), 'image/png'))
  return new Uint8Array(await blob.arrayBuffer())
}

function fit(ctx: CanvasRenderingContext2D, text: string, max: number): string {
  if (ctx.measureText(text).width <= max) return text
  let s = text
  while (s.length > 1 && ctx.measureText(`${s}…`).width > max) s = s.slice(0, -1)
  return `${s}…`
}

const MM = 72 / 25.4

/** Print-ready PDF: one A6 card, or an A4 sheet of four A6 cards with cut gaps. */
export async function cardPdf(slug: string, name: string, layout: 'a6' | 'a4x4'): Promise<Uint8Array> {
  const pdf = await PDFDocument.create()
  pdf.setTitle(`${name} — QR`)
  const png = await pdf.embedPng(await cardPng(slug, name))
  const cw = 105 * MM
  const ch = 148 * MM
  if (layout === 'a6') {
    pdf.addPage([cw, ch]).drawImage(png, { x: 0, y: 0, width: cw, height: ch })
  } else {
    const page = pdf.addPage([210 * MM, 297 * MM])
    for (const [x, y] of [[0, 0], [cw, 0], [0, ch], [cw, ch]]) {
      // 3 mm inset so cutting along the quarter lines leaves a clean margin.
      page.drawImage(png, { x: x + 3 * MM, y: y + 3 * MM, width: cw - 6 * MM, height: ch - 6 * MM })
    }
  }
  return pdf.save()
}

export function download(data: Uint8Array | string, filename: string, type: string) {
  const blob = typeof data === 'string' && data.startsWith('data:')
    ? dataUrlToBlob(data)
    : new Blob([data as BlobPart], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [head, b64] = dataUrl.split(',')
  const type = head.match(/data:(.*?);/)?.[1] ?? 'application/octet-stream'
  const bin = atob(b64)
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  return new Blob([bytes], { type })
}
