import { useEffect, useRef, useState } from 'react'
import { startTemporary, useIsTemporary, useSession } from './authClient'
import { AuthScreen, ResetPassword } from './AuthScreens'
import { Dashboard } from './Dashboard'
import { NewGuide } from './NewGuide'
import { Editor } from './Editor'
import { Preview } from './Preview'
import { useAppPath } from './nav'
import { Shell } from './Shell'

/* ============================================================================
 *  🧑‍💼  OWNER APP — /app/*
 * ----------------------------------------------------------------------------
 *  Owners sign up, create a guide (town + web address), fill in their
 *  settings, preview, pay and go live. Lazy-loaded: guests never download it.
 *
 *    /app                  dashboard (or sign-up when signed out)
 *    /app/new              new guide
 *    /app/guide/<id>       guide editor
 *    /app/preview/<id>     the draft, rendered as guests will see it
 *    /app/save             sign up / sign in to keep a guide made on a temporary account
 *    /app/reset-password   landing page of the reset email
 *
 *  Signed-out visitors on /app/new (the landing page's "Izradite svoj vodič")
 *  get a temporary account at once and start building; they sign up later
 *  to save or publish.
 * ========================================================================== */
export default function OwnerApp() {
  const path = useAppPath()
  const { data: session, isPending } = useSession()
  const temporary = useIsTemporary()
  const [startFailed, setStartFailed] = useState(false)
  const started = useRef(false)

  // Start building straight away: temporary account for signed-out visitors on /app/new.
  const autoStart = path === 'new' && !isPending && !session && !startFailed
  useEffect(() => {
    if (!autoStart || started.current) return
    started.current = true
    startTemporary().then((ok) => !ok && setStartFailed(true))
  }, [autoStart])

  if (path === 'reset-password') return <ResetPassword />
  // No loading text: the new-guide form opens at once (the temporary account is
  // created in the background); other pages show the empty frame for a moment.
  if (path === 'new' && (isPending || autoStart || (!session && !startFailed))) return <NewGuide />
  if (isPending) return <Shell />
  if (!session) return <AuthScreen initial={path === 'login' ? 'signin' : 'signup'} />
  if (path.startsWith('save')) return temporary ? <AuthScreen initial="signup" claim /> : <Dashboard />

  if (path === 'new') return <NewGuide />
  const [section, id] = path.split('/')
  if (section === 'guide' && id) return <Editor id={id} />
  if (section === 'preview' && id) return <Preview id={id} />
  return <Dashboard />
}
