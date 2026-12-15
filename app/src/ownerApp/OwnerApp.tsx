import { useSession } from './authClient'
import { AuthScreen, ResetPassword } from './AuthScreens'
import { Dashboard } from './Dashboard'
import { NewGuide } from './NewGuide'
import { Editor } from './Editor'
import { Preview } from './Preview'
import { useAppPath } from './nav'
import { Shell } from './Shell'
import { t } from './i18n'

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
 *    /app/reset-password   landing page of the reset email
 * ========================================================================== */
export default function OwnerApp() {
  const path = useAppPath()
  const { data: session, isPending } = useSession()

  if (path === 'reset-password') return <ResetPassword />
  if (isPending) return <Shell><p className="text-sm text-slate-500">{t('loading')}</p></Shell>
  if (!session) return <AuthScreen initial={path === 'login' ? 'signin' : 'signup'} />

  if (path === 'new') return <NewGuide />
  const [section, id] = path.split('/')
  if (section === 'guide' && id) return <Editor id={id} />
  if (section === 'preview' && id) return <Preview id={id} />
  return <Dashboard />
}
