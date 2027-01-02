import { useEffect, useRef, useState, type FormEvent } from 'react'
import { islands } from '../data/content'
import { SITE_URL } from '../product'
import { api, ApiError } from './api'
import { navigate } from './nav'
import { ErrorNote, Field, Shell } from './Shell'
import { t } from './i18n'
import { Select } from './Select'

/** Same rules as api/_lib/slugs.ts slugify, so the address updates on every keystroke. */
function slugify(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
    .replace(/-+$/g, '')
}

/** Towns the owner can pick: one per bundled island file. */
const TOWNS = Object.entries(islands).map(([id, island]) => ({ id, name: island.name }))

/** /app/new — name, town and web address for a new draft guide. */
export function NewGuide() {
  const [name, setName] = useState('')
  const [island, setIsland] = useState('')
  const [slug, setSlug] = useState('')
  const [slugEdited, setSlugEdited] = useState(false)
  const [slugState, setSlugState] = useState<'ok' | 'taken' | 'invalid' | 'checking' | null>(null)
  const [apartments, setApartments] = useState(1)
  const [takenSuggestion, setTakenSuggestion] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const timer = useRef<number>()

  // When the address from the name is taken, the next free one is used automatically.
  const [suggested, setSuggested] = useState<{ for: string; slug: string } | null>(null)
  // The address follows the name on every keystroke until the owner edits it.
  const base = slugify(name)
  const effectiveSlug = slugEdited ? slug : suggested?.for === base ? suggested.slug : base
  // Availability: checked shortly after typing stops.
  useEffect(() => {
    window.clearTimeout(timer.current)
    if (!effectiveSlug) return setSlugState(null)
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(effectiveSlug) || effectiveSlug.length < 3) return setSlugState('invalid')
    setSlugState('checking')
    timer.current = window.setTimeout(async () => {
      try {
        const r = await api.checkSlug({ slug: effectiveSlug })
        if (r.ok === false && r.reason === 'taken' && r.suggestion) {
          if (!slugEdited) {
            setSuggested({ for: base, slug: r.suggestion }) // switch to the free address
            return
          }
          setTakenSuggestion(r.suggestion)
        } else setTakenSuggestion(null)
        setSlugState(r.ok ? 'ok' : (r.reason ?? 'invalid'))
      } catch {
        setSlugState(null)
      }
    }, 200)
  }, [effectiveSlug])

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const { id } = await api.createProperty({ name, island, slug: effectiveSlug, apartments })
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
    slugState === 'taken' ? (
      <span className="text-red-600">
        {t('slugTaken')}
        {takenSuggestion && (
          <>
            {' '}
            <button type="button" className="font-semibold underline" onClick={() => { setSlug(takenSuggestion); setSlugEdited(true) }}>
              {t('slugUse')} {takenSuggestion}
            </button>
          </>
        )}
      </span>
    )
    : slugState === 'invalid' ? <span className="text-red-600">{t('slugInvalid')}</span>
    : slugState === 'ok' ? <span className="text-emerald-700">✓ {suggested && !slugEdited && suggested.for === base && suggested.slug === effectiveSlug ? t('slugAuto') : t('slugOk')}</span>
    : slugState === 'checking' ? <span className="text-slate-400">{t('slugChecking')}</span>
    : null

  return (
    <Shell signedIn>
      <ol className="flex items-center gap-1.5" aria-hidden>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <li key={i} className={`h-1.5 flex-1 rounded-full ${i === 0 ? 'bg-ink' : 'bg-slate-200'}`} />)}
      </ol>
      <p className="mb-4 mt-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
        {t('stepOf')} 1/7 · <span className="text-ink">{t('stepStart')}</span>
      </p>
      <div className="card p-6">
        <h1 className="section-title text-2xl">{t('newGuideTitle')}</h1>
        <form onSubmit={submit} className="mt-5 space-y-4">
          <Field label={t('propName')}>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder={t('propNamePh')} required minLength={2} maxLength={80} />
          </Field>
          <Field label={t('town')} help={t('townHelp')}>
            <Select value={island} onChange={setIsland} placeholder={t('townPick')} ariaLabel={t('town')} options={TOWNS.map((town) => ({ value: town.id, label: town.name }))} />
          </Field>
          <Field label={t('apartmentCount')} help={t('apartmentCountHelp')}>
            <input className="input w-28" type="number" inputMode="numeric" min={1} max={30} value={apartments} onChange={(e) => setApartments(Math.min(30, Math.max(1, Number(e.target.value) || 1)))} />
          </Field>
          <Field label={t('address')} help={slugHelp}>
            <div className="flex items-center gap-1">
              <span className="shrink-0 text-sm text-slate-500">{host}/</span>
              <input
                className="input font-mono"
                value={effectiveSlug}
                onChange={(e) => {
                  setSlugEdited(true)
                  setSlug(e.target.value.toLowerCase().replace(/\s+/g, '-'))
                }}
                required
              />
            </div>
            {effectiveSlug && (
              <p className="mt-2 break-all rounded-lg bg-shell-100 px-3 py-2 font-mono text-sm text-ink">
                {host}/<strong>{effectiveSlug}</strong>
              </p>
            )}
          </Field>
          <ErrorNote text={error} />
          <button className="btn-primary w-full" disabled={busy || slugState !== 'ok' || !island}>{t('create')}</button>
        </form>
      </div>
    </Shell>
  )
}
