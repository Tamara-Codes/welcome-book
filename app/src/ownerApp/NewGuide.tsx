import { useEffect, useRef, useState, type FormEvent } from 'react'
import { islands } from '../data/content'
import { SITE_URL } from '../product'
import { api, ApiError } from './api'
import { navigate } from './nav'
import { ErrorNote, Field, Shell } from './Shell'
import { t } from './i18n'

/** Towns the owner can pick: one per bundled island file. */
const TOWNS = Object.entries(islands).map(([id, island]) => ({ id, name: island.name }))

/** /app/new — name, town and web address for a new draft guide. */
export function NewGuide() {
  const [name, setName] = useState('')
  const [island, setIsland] = useState('')
  const [slug, setSlug] = useState('')
  const [slugEdited, setSlugEdited] = useState(false)
  const [slugState, setSlugState] = useState<'ok' | 'taken' | 'invalid' | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const timer = useRef<number>()

  // Suggest an address from the name until the owner edits it; check availability as they type.
  useEffect(() => {
    window.clearTimeout(timer.current)
    if (!name && !slug) return setSlugState(null)
    timer.current = window.setTimeout(async () => {
      try {
        const r = slugEdited ? await api.checkSlug({ slug }) : await api.checkSlug({ name })
        if (!slugEdited) setSlug(r.slug)
        setSlugState(r.ok ? 'ok' : (r.reason ?? 'invalid'))
      } catch {
        setSlugState(null)
      }
    }, 350)
  }, [name, slug, slugEdited])

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const { id } = await api.createProperty({ name, island, slug })
      navigate(`guide/${id}`)
    } catch (err) {
      if (err instanceof ApiError && err.code.startsWith('slug_')) setSlugState(err.code === 'slug_taken' ? 'taken' : 'invalid')
      else setError(t('genericError'))
    } finally {
      setBusy(false)
    }
  }

  const host = SITE_URL.replace(/^https?:\/\//, '')
  const slugHelp =
    slugState === 'taken' ? <span className="text-red-600">{t('slugTaken')}</span>
    : slugState === 'invalid' ? <span className="text-red-600">{t('slugInvalid')}</span>
    : slugState === 'ok' ? <span className="text-emerald-700">{t('slugOk')}</span>
    : null

  return (
    <Shell signedIn>
      <div className="card p-6">
        <h1 className="section-title">{t('newGuideTitle')}</h1>
        <form onSubmit={submit} className="mt-5 space-y-4">
          <Field label={t('propName')}>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder={t('propNamePh')} required minLength={2} maxLength={80} />
          </Field>
          <Field label={t('town')} help={t('townHelp')}>
            <select className="input" value={island} onChange={(e) => setIsland(e.target.value)} required>
              <option value="" disabled>{t('townPick')}</option>
              {TOWNS.map((town) => <option key={town.id} value={town.id}>{town.name}</option>)}
            </select>
          </Field>
          <Field label={t('address')} help={slugHelp}>
            <div className="flex items-center gap-1">
              <span className="shrink-0 text-sm text-slate-500">{host}/</span>
              <input
                className="input font-mono"
                value={slug}
                onChange={(e) => {
                  setSlugEdited(true)
                  setSlug(e.target.value.toLowerCase())
                }}
                required
              />
            </div>
          </Field>
          <ErrorNote text={error} />
          <button className="btn-primary w-full" disabled={busy || slugState !== 'ok' || !island}>{t('create')}</button>
        </form>
      </div>
    </Shell>
  )
}
