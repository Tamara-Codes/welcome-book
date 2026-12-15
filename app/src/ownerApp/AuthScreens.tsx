import { useState, type FormEvent } from 'react'
import { authClient, signIn, signUp } from './authClient'
import { navigate } from './nav'
import { ErrorNote, Field, Shell } from './Shell'
import { t } from './i18n'

type Mode = 'signin' | 'signup' | 'forgot'

/** Show "Continue with Google" only once Google sign-in is configured on the server. */
const GOOGLE_ENABLED = import.meta.env.VITE_GOOGLE_SIGNIN === '1'

/** Where to return after saving a temporary guide (/app/save?back=/app/guide/…). */
function claimBack(): string | null {
  const back = new URLSearchParams(window.location.search).get('back')
  return back && back.startsWith('/app/') ? back : null
}

/** Sign in / sign up / forgot password, all on /app while signed out. With
 *  `claim`, the owner is on a temporary account and this saves their guide
 *  to a real one (Better Auth links the accounts; drafts move over). */
export function AuthScreen({ initial = 'signup', claim = false }: { initial?: Mode; claim?: boolean }) {
  const [mode, setMode] = useState<Mode>(initial)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      if (mode === 'signup') {
        const { error } = await signUp.email({ name, email, password })
        if (error) setError(error.code === 'USER_ALREADY_EXISTS' || error.status === 422 ? t('emailTaken') : t('genericError'))
        else if (claim) returnAfterClaim()
      } else if (mode === 'signin') {
        const { error } = await signIn.email({ email, password })
        if (error) setError(error.status === 401 ? t('badLogin') : t('genericError'))
        else if (claim) returnAfterClaim()
      } else {
        await authClient.requestPasswordReset({ email, redirectTo: '/app/reset-password' })
        setSent(true)
      }
    } catch {
      setError(t('genericError'))
    } finally {
      setBusy(false)
    }
  }

  function returnAfterClaim() {
    const back = claimBack()
    navigate(back ? back.replace(/^\/app\/?/, '') : '')
  }

  const title = claim && mode === 'signup' ? t('claimTitle') : mode === 'signup' ? t('signUpTitle') : mode === 'signin' ? t('signInTitle') : t('forgotTitle')

  return (
    <Shell>
      <div className="card p-6">
        <h1 className="section-title">{title}</h1>
        {mode === 'signup' && <p className="mt-2 text-sm text-slate-600">{claim ? t('claimLead') : t('signUpLead')}</p>}

        {mode !== 'forgot' && GOOGLE_ENABLED && (
          <>
            <button
              type="button"
              className="btn-sand mt-5 w-full"
              onClick={() => signIn.social({ provider: 'google', callbackURL: claimBack() ?? '/app' })}
            >
              {t('google')}
            </button>
            <div className="my-4 text-center text-xs uppercase tracking-wide text-slate-400">{t('or')}</div>
          </>
        )}

        {mode === 'forgot' && sent ? (
          <p className="mt-4 text-sm text-slate-700">{t('linkSent')}</p>
        ) : (
          <form onSubmit={submit} className="mt-4 space-y-4">
            {mode === 'signup' && (
              <Field label={t('name')}>
                <input className="input" value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" />
              </Field>
            )}
            <Field label={t('email')}>
              <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
            </Field>
            {mode !== 'forgot' && (
              <Field label={t('password')}>
                <input
                  className="input"
                  type="password"
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                />
              </Field>
            )}
            <ErrorNote text={error} />
            <button className="btn-primary w-full" disabled={busy}>
              {mode === 'signup' ? t('signUp') : mode === 'signin' ? t('signIn') : t('sendLink')}
            </button>
          </form>
        )}

        <div className="mt-5 flex flex-col gap-2 text-center text-sm">
          {mode === 'signup' && <button className="text-sea-700 hover:underline" onClick={() => setMode('signin')}>{t('haveAccount')}</button>}
          {mode === 'signin' && (
            <>
              <button className="text-sea-700 hover:underline" onClick={() => setMode('signup')}>{t('noAccount')}</button>
              <button className="text-slate-500 hover:underline" onClick={() => setMode('forgot')}>{t('forgot')}</button>
            </>
          )}
          {mode === 'forgot' && <button className="text-slate-500 hover:underline" onClick={() => { setMode('signin'); setSent(false) }}>{t('back')}</button>}
        </div>
      </div>
    </Shell>
  )
}

/** /app/reset-password?token=… — the link from the reset email lands here. */
export function ResetPassword() {
  const token = new URLSearchParams(window.location.search).get('token') ?? ''
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    const { error } = await authClient.resetPassword({ newPassword: password, token })
    if (error) setError(t('genericError'))
    else setDone(true)
  }

  return (
    <Shell>
      <div className="card p-6">
        <h1 className="section-title">{t('forgotTitle')}</h1>
        {done ? (
          <>
            <p className="mt-4 text-sm text-slate-700">{t('passwordSaved')}</p>
            <button className="btn-primary mt-4 w-full" onClick={() => navigate('')}>{t('signIn')}</button>
          </>
        ) : (
          <form onSubmit={submit} className="mt-4 space-y-4">
            <Field label={t('newPassword')}>
              <input className="input" type="password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="new-password" />
            </Field>
            <ErrorNote text={error} />
            <button className="btn-primary w-full">{t('savePassword')}</button>
          </form>
        )}
      </div>
    </Shell>
  )
}
