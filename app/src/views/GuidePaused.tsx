import { PRODUCT_NAME } from '../product'

/**
 * Shown when an owner's published guide is paused (subscription cancelled or
 * unpaid). Guests see a neutral note instead of a broken page. Deliberately
 * multilingual without loading the guide's language machinery.
 */
export function GuidePaused() {
  return (
    <div className="mx-auto flex min-h-screen max-w-screen-sm flex-col items-center justify-center px-6 text-center">
      <h1 className="font-display text-2xl font-bold text-sea-800">{PRODUCT_NAME}</h1>
      <p className="mt-3 text-slate-600">This guest guide is currently unavailable. Please contact your host.</p>
      <p className="mt-2 text-sm text-slate-500">Ovaj vodič trenutno nije dostupan. Molimo kontaktirajte domaćina.</p>
      <p className="mt-1 text-sm text-slate-500">Dieser Gästeführer ist derzeit nicht verfügbar. Bitte wenden Sie sich an Ihren Gastgeber.</p>
    </div>
  )
}
