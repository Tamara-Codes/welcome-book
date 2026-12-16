import type { ReactNode } from 'react'
import { PRODUCT_NAME } from '../product'
import { navigate } from './nav'
import { signOut, useIsTemporary } from './authClient'
import { t } from './i18n'

/** Page frame for the owner app: brand bar + centred column. */
export function Shell({ children, signedIn = false, wide = false }: { children?: ReactNode; signedIn?: boolean; wide?: boolean }) {
  const temporary = useIsTemporary()
  return (
    <div className="owner-app min-h-screen bg-shell font-hanken text-ink">
      <header className="sticky top-0 z-30 border-b border-ink/10 bg-white/90 backdrop-blur-md">
        <div className={`mx-auto flex items-center justify-between px-4 py-3 ${wide ? 'max-w-5xl' : 'max-w-xl'}`}>
          <button className="flex min-w-0 items-center gap-2.5" onClick={() => navigate('')}>
            <img src="/favicon.svg" alt="" className="h-8 w-8 shrink-0 rounded-xl" />
            <span className="truncate font-fraunces text-lg font-medium tracking-tight text-ink">{PRODUCT_NAME}</span>
          </button>
          {signedIn && temporary && (
            <button className="btn-primary px-3 py-2" onClick={() => navigate(`save?back=${encodeURIComponent(window.location.pathname)}`)}>
              {t('saveAccount')}
            </button>
          )}
          {signedIn && !temporary && (
            <button
              className="text-sm font-semibold text-slate-500 hover:text-slate-800"
              onClick={async () => {
                await signOut()
                navigate('')
              }}
            >
              {t('signOut')}
            </button>
          )}
        </div>
      </header>
      <main className={`mx-auto px-4 py-6 ${wide ? 'max-w-5xl' : 'max-w-xl'}`}>{children}</main>
    </div>
  )
}

export function Field({ label, children, help }: { label: string; children: ReactNode; help?: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold text-slate-700">{label}</span>
      {children}
      {help && <span className="mt-1 block text-xs text-slate-500">{help}</span>}
    </label>
  )
}

export function ErrorNote({ text }: { text: string | null }) {
  if (!text) return null
  return <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{text}</p>
}
