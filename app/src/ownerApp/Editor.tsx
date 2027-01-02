import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  islands,
  OPTIONAL_SECTIONS,
  type Contact,
  type OptionalSection,
  type PlaceCard,
  type Property,
} from '../data/content'
import { tx, type Lang } from '../i18n/types'
import { ui, type UIKey } from '../i18n/ui'
import { Icon, type IconName } from '../components/Icon'
import { mapsHref } from '../lib/links'
import { getCountries, getCountryCallingCode, parsePhoneNumberFromString, type CountryCode } from 'libphonenumber-js/min'
import { guideUrl } from '../product'
import { api, type OwnerPropertyDetail } from './api'
import { asLocalized, LocalizedField, TextField, type LocalizedDraft } from './fields'
import { navigate } from './nav'
import { StatusPanel } from './StatusPanel'
import { QrDownloads } from './QrDownloads'
import { CardRequest } from './CardRequest'
import { ErrorNote, Field, Shell } from './Shell'
import { Select } from './Select'
import { OwnPlaces, type OwnSection } from './OwnPlaces'
import { ownerLang, t, type StringKey } from './i18n'

/* ============================================================================
 *  ✏️  GUIDE BUILDER — /app/guide/<id>
 *  A step-by-step wizard over one draft `Property`:
 *    1 Welcome (name, greeting, writing language)  2 Host (name, one WhatsApp
 *    number)  3 Your place (Wi-Fi, check-in/out, rules)  4 Recommendations
 *    (every place shown in full, switch off what you don't want)  5 Preview &
 *    publish (Spremi vodič / Objavi, QR once live).
 *  Moving between steps saves automatically; the server validates,
 *  auto-translates and (if live) republishes.
 * ========================================================================== */

type Step = 'welcome' | 'host' | 'stay' | 'sections' | 'magnets' | 'publish'
const STEPS: { key: Step; label: StringKey }[] = [
  { key: 'welcome', label: 'stepWelcome' },
  { key: 'host', label: 'stepHost' },
  { key: 'stay', label: 'stepStay' },
  { key: 'sections', label: 'stepSections' },
  { key: 'magnets', label: 'stepMagnets' },
  { key: 'publish', label: 'stepPublish' },
]


export function Editor({ id }: { id: string }) {
  const [row, setRow] = useState<OwnerPropertyDetail | null>(null)
  const [data, setData] = useState<Property | null>(null)
  const [source, setSource] = useState<Lang>('hr')
  const [step, setStep] = useState<Step>(() => {
    // Coming back from saving the guide to an account: resume where the owner was.
    const saved = sessionStorage.getItem(`wb-step-${id}`)
    return STEPS.some((x) => x.key === saved) ? (saved as Step) : 'welcome'
  })
  const [sectionPage, setSectionPage] = useState(0)
  const [apartments, setApartments] = useState(1)
  const [boxNow, setBoxNow] = useState('')
  const [boxTouched, setBoxTouched] = useState(false)
  const [phoneRaw, setPhoneRaw] = useState('')
  const [phoneTouched, setPhoneTouched] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState<{ kind: 'ok' | 'warn' | 'error'; text: string } | null>(null)
  const [missing, setMissing] = useState(false)

  useEffect(() => {
    api
      .getProperty(id)
      .then((r) => {
        setRow(r)
        setData(r.data)
        setSource(r.sourceLang)
        setApartments(r.cardQuantity || 1)
        setBoxNow(r.cardDelivery ?? '')
        setPhoneRaw(r.data.host.whatsapp ? `+${r.data.host.whatsapp}` : r.data.host.phone)
        // Live guides open on the status step (link, QR, paid until).
        if (r.status !== 'draft') setStep('publish')
      })
      .catch(() => setMissing(true))
  }, [id])

  useEffect(() => {
    sessionStorage.setItem(`wb-step-${id}`, step)
  }, [id, step])

  /** Re-read status after payment (keeps unsaved edits out of it). */
  const refresh = useCallback(async () => {
    const r = await api.getProperty(id)
    setRow(r)
    return r
  }, [id])

  // Warn before leaving with unsaved edits.
  useEffect(() => {
    if (!dirty) return
    const onUnload = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', onUnload)
    return () => window.removeEventListener('beforeunload', onUnload)
  }, [dirty])

  // Saves run in the background (the server translates into 8 languages, which
  // takes a few seconds). `version` counts edits so a save that finishes after
  // further typing never overwrites those newer edits.
  const version = useRef(0)
  const dataRef = useRef<Property | null>(null)
  const sourceRef = useRef<Lang>('hr')
  dataRef.current = data
  const magnetsRef = useRef({ apartments: 1, boxNow: '' })
  magnetsRef.current = { apartments, boxNow }
  sourceRef.current = source
  const inFlight = useRef<Promise<boolean> | null>(null)
  const again = useRef(false)

  /** Apply an edit to a copy of the draft. */
  function edit(fn: (d: Property) => void) {
    version.current++
    setData((prev) => {
      if (!prev) return prev
      const next = structuredClone(prev)
      fn(next)
      return next
    })
    setDirty(true)
    setNotice(null)
  }

  /** Save the current draft. Never blocks the UI; overlapping calls are merged. */
  function save(): Promise<boolean> {
    if (inFlight.current) {
      again.current = true
      return inFlight.current
    }
    const run = async (): Promise<boolean> => {
      const draft = dataRef.current
      if (!draft) return false
      const v = version.current
      setSaving(true)
      setNotice(null)
      try {
        const r = await api.saveProperty(id, draft, sourceRef.current, row?.cardStatus === 'none' ? magnetsRef.current : undefined)
        setRow(r)
        if (version.current === v) {
          setData(r.data) // now with all translations
          setDirty(false)
          setNotice(r.translationPending ? { kind: 'warn', text: t('translationPending') } : { kind: 'ok', text: t('saved') })
        }
        return true
      } catch {
        setNotice({ kind: 'error', text: t('genericError') })
        return false
      } finally {
        setSaving(false)
      }
    }
    const p = (async () => {
      let ok = await run()
      while (again.current) {
        again.current = false
        ok = await run()
      }
      inFlight.current = null
      return ok
    })()
    inFlight.current = p
    return p
  }

  /** Go to another step, saving first (autosave). */
  /** Dalje / Natrag: inside the recommendations step they move between categories first. */
  function stepForward() {
    if (step === 'sections' && sectionPage < SECTION_PAGES.length - 1) {
      setSectionPage(sectionPage + 1)
      window.scrollTo(0, 0)
      if (dirty) void save()
      return
    }
    const n = STEPS[STEPS.findIndex((x) => x.key === step) + 1]
    if (!n) return
    if (n.key === 'sections') setSectionPage(0)
    goTo(n.key)
  }
  function stepBack() {
    if (step === 'sections' && sectionPage > 0) {
      setSectionPage(sectionPage - 1)
      window.scrollTo(0, 0)
      if (dirty) void save()
      return
    }
    const p = STEPS[STEPS.findIndex((x) => x.key === step) - 1]
    if (!p) return
    if (p.key === 'sections') setSectionPage(SECTION_PAGES.length - 1)
    goTo(p.key)
  }

  function goTo(next: Step) {
    // The host step needs a valid number before moving forward.
    const forward = STEPS.findIndex((x) => x.key === next) > STEPS.findIndex((x) => x.key === step)
    if (step === 'host' && forward && !hostNumberOk(phoneRaw)) {
      setPhoneTouched(true)
      return
    }
    // Magnets need a locker before moving on (unless already ordered).
    if (step === 'magnets' && forward && row?.cardStatus === 'none' && boxNow.trim().length < 5) {
      setBoxTouched(true)
      return
    }
    setStep(next)
    window.scrollTo(0, 0)
    if (dirty) void save() // in the background: the next step shows at once
  }

  if (missing) return <Shell signedIn><ErrorNote text={t('notFound')} /></Shell>
  if (!row || !data) return <Shell signedIn><p className="text-sm text-slate-500">{t('loading')}</p></Shell>

  const index = STEPS.findIndex((x) => x.key === step)
  const prev = STEPS[index - 1]
  const next = STEPS[index + 1]

  const wide = step === 'sections'
  return (
    <Shell signedIn wide={wide}>
      <button className="text-sm font-semibold text-sea-700 hover:underline" onClick={() => navigate('')}>{t('backToGuides')}</button>
      <div className="mt-2">
        <h1 className="section-title text-2xl">{data.property.name}</h1>
        <p className="font-mono text-xs text-slate-500">{guideUrl(row.slug).replace(/^https?:\/\//, '')}</p>
      </div>

      {/* Progress: step 1 (town and address) was the new-guide page; these are 2–6, each clickable */}
      <ol className="mt-5 flex items-center gap-1.5">
        <li className="flex-1"><span className="block h-1.5 w-full rounded-full bg-ink" /></li>
        {STEPS.map((x, i) => (
          <li key={x.key} className="flex-1">
            <button
              type="button"
              onClick={() => goTo(x.key)}
              className={`h-1.5 w-full rounded-full transition ${i <= index ? 'bg-ink' : 'bg-slate-200'}`}
              aria-label={t(x.label)}
              aria-current={x.key === step ? 'step' : undefined}
            />
          </li>
        ))}
      </ol>
      <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
        {t('stepOf')} {index + 2}/{STEPS.length + 1} · <span className="text-ink">{t(STEPS[index].label)}</span>
      </p>

      <div className="card mt-4 space-y-4 p-5 pb-6">
        {step === 'welcome' && (
          <>
            <p className="text-sm text-slate-600">{t('welcomeLead')}</p>
            <Basics data={data} edit={edit} source={source} />
          </>
        )}
        {step === 'host' && <><p className="text-sm text-slate-600">{t('hostLead')}</p><Host data={data} edit={edit} raw={phoneRaw} setRaw={setPhoneRaw} showError={phoneTouched} /></>}
        {step === 'stay' && <><p className="text-sm text-slate-600">{t('stayLead')}</p><Info data={data} edit={edit} source={source} /></>}
        {step === 'sections' && <Sections data={data} edit={edit} page={sectionPage} source={source} />}
        {step === 'magnets' && (
          <>
            <p className="text-sm text-slate-600">{t('magnetsLead')}</p>
            {row?.cardStatus === 'none' ? (
              <>
                <Field label={t('cardQuantity')}>
                  <input className="input w-28" type="number" inputMode="numeric" min={1} max={30} value={apartments} onChange={(e) => { version.current++; setApartments(Math.min(30, Math.max(1, Number(e.target.value) || 1))); setDirty(true) }} />
                </Field>
                <a className="btn-sand w-full" href="https://boxnow.hr/locker-finder" target="_blank" rel="noreferrer">{t('boxNowFind')}</a>
                <Field label={t('boxNowLabel')} help={t('boxNowHelp')}>
                  <input className="input" maxLength={200} placeholder="11164" value={boxNow} onChange={(e) => { version.current++; setBoxNow(e.target.value); setDirty(true) }} />
                </Field>
                {boxTouched && boxNow.trim().length < 5 && <p className="-mt-2 text-sm text-red-600">{t('boxNowRequired')}</p>}
              </>
            ) : (
              <p className="text-sm text-emerald-700">✓ {t('cardRequested')}</p>
            )}
          </>
        )}
        {step === 'publish' && (
          <>
            <p className="text-sm text-slate-600">{t('publishLead')}</p>
            <a className="btn-sand w-full" href={`/app/preview/${id}`} target="_blank" rel="noreferrer">{t('openPreview')} ↗</a>
          </>
        )}
      </div>

      {step === 'publish' && (
        <StatusPanel row={row} dirty={dirty} onRefresh={refresh}>
          <QrDownloads slug={row.slug} name={data.property.name} />
          <CardRequest row={row} onDone={refresh} />
        </StatusPanel>
      )}

      <div className="h-24" />
      <div className="fixed inset-x-0 bottom-0 border-t border-slate-200 bg-white/95 backdrop-blur">
        <div className={`mx-auto flex items-center justify-between gap-3 px-4 py-3 ${wide ? 'max-w-5xl' : 'max-w-xl'}`}>
          <button className="btn-sand" disabled={!prev} onClick={stepBack}>← {t('backStep')}</button>
          <span className={`min-w-0 flex-1 truncate text-center text-xs ${notice?.kind === 'error' ? 'text-red-600' : notice?.kind === 'warn' ? 'text-amber-700' : 'text-slate-500'}`}>
            {saving ? t('saving') : notice ? notice.text : dirty ? t('unsaved') : ''}
          </span>
          {next ? (
            <button className="btn-primary" onClick={stepForward}>{t('next')} →</button>
          ) : (
            <button className="btn-primary" onClick={() => void save()} disabled={saving || !dirty}>{t('save')}</button>
          )}
        </div>
      </div>
    </Shell>
  )
}

type EditProps = { data: Property; edit: (fn: (d: Property) => void) => void; source: Lang }

function Basics({ data, edit, source }: EditProps) {
  return (
    <>
      <TextField label={t('propNameShort')} value={data.property.name} onChange={(v) => edit((d) => { d.property.name = v })} />
      <LocalizedField label={t('tagline')} source={source} value={data.property.tagline} onChange={(v) => edit((d) => { d.property.tagline = asLocalized(v) })} multiline />
    </>
  )
}

/** Parse what the owner typed (Croatian numbers may skip +385). */
function parsePhone(input: string) {
  const p = parsePhoneNumberFromString(input.trim(), 'HR')
  return p && p.isValid() ? p : null
}

/** True when the host step may be left: a valid number is set. */
function hostNumberOk(raw: string): boolean {
  return Boolean(parsePhone(raw))
}

const TOP_COUNTRIES: CountryCode[] = ['HR', 'SI', 'AT', 'DE', 'IT', 'CZ', 'SK', 'PL', 'HU', 'GB', 'NL', 'FR', 'CH', 'BA', 'RS']

/** Country options for the prefix drop-down: the usual guests' countries first. */
const COUNTRY_OPTIONS = (() => {
  const names = new Intl.DisplayNames([ownerLang === 'en' ? 'en' : 'hr'], { type: 'region' })
  const all = getCountries().map((c) => ({ c, name: names.of(c) ?? c, code: getCountryCallingCode(c) }))
  const top = TOP_COUNTRIES.map((c) => all.find((x) => x.c === c)!)
  const rest = all.filter((x) => !TOP_COUNTRIES.includes(x.c)).sort((x, y) => x.name.localeCompare(y.name, 'hr'))
  return [...top, ...rest].map((x) => ({ value: x.c, label: `${x.name} +${x.code}`, code: x.code }))
})()

/** One number for calls and WhatsApp: country prefix drop-down + number, stored as
 *  `whatsapp` (digits) and `phone` (+digits), only once it is a valid number.
 *  `raw` (kept by the wizard) is the full "+prefix number" text, or '' when empty. */
function Host({ data, edit, raw, setRaw, showError }: Omit<EditProps, 'source'> & { raw: string; setRaw: (v: string) => void; showError: boolean }) {
  const initial = parsePhone(raw)
  const [country, setCountry] = useState<CountryCode>(initial?.country ?? 'HR')
  const [national, setNational] = useState(initial ? initial.nationalNumber : '')
  const code = getCountryCallingCode(country)
  const parsed = parsePhone(raw)
  const error = !national.trim() ? t('phoneRequired') : parsed ? null : t('phoneInvalid')

  function update(nextCountry: CountryCode, nextNational: string) {
    const full = nextNational.trim() ? `+${getCountryCallingCode(nextCountry)}${nextNational.replace(/[^\d]/g, '')}` : ''
    setRaw(full)
    const p = parsePhone(full)
    if (p) edit((d) => { d.host.whatsapp = p.number.replace(/^\+/, ''); d.host.phone = p.number })
  }

  return (
    <>
      <TextField label={t('hostName')} value={data.host.name} onChange={(v) => edit((d) => { d.host.name = v })} />
      <Field label={t('hostNumber')} help={t('hostNumberHelp')}>
        <div className="flex gap-2">
          <div className="w-28 shrink-0">
            <Select
              value={country}
              display={`+${code}`}
              ariaLabel={t('country')}
              options={COUNTRY_OPTIONS}
              onChange={(v) => { setCountry(v as CountryCode); update(v as CountryCode, national) }}
            />
          </div>
          <input
            className="input flex-1"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            placeholder={country === 'HR' ? '91 123 4567' : ''}
            value={national}
            onChange={(e) => { setNational(e.target.value); update(country, e.target.value) }}
          />
        </div>
      </Field>
      {parsed && <p className="-mt-2 text-xs text-emerald-700">✓ {parsed.formatInternational()}</p>}
      {showError && error && <p className="-mt-2 text-sm text-red-600">{error}</p>}
    </>
  )
}

function Info({ data, edit, source }: EditProps) {
  const info = data.apartmentInfo
  /** Optional texts: empty in the owner's language = hidden from guests. */
  const optional = (key: 'parking' | 'quietHours') => (v: LocalizedDraft) =>
    edit((d) => {
      if (Object.values(v).some((s) => s?.trim())) d.apartmentInfo[key] = asLocalized(v)
      else delete d.apartmentInfo[key]
    })
  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <TextField label={t('wifiNetwork')} mono value={info.wifi.network} onChange={(v) => edit((d) => { d.apartmentInfo.wifi.network = v })} />
        <TextField label={t('wifiPassword')} mono value={info.wifi.password} onChange={(v) => edit((d) => { d.apartmentInfo.wifi.password = v })} />
        <TextField label={t('checkIn')} type="time" value={info.checkIn} onChange={(v) => edit((d) => { d.apartmentInfo.checkIn = v })} />
        <TextField label={t('checkOut')} type="time" value={info.checkOut} onChange={(v) => edit((d) => { d.apartmentInfo.checkOut = v })} />
      </div>
      <LocalizedField label={t('parking')} help={t('optionalHide')} source={source} multiline value={info.parking} onChange={optional('parking')} />
      <LocalizedField label={t('trash')} source={source} multiline value={info.trash} onChange={(v) => edit((d) => { d.apartmentInfo.trash = asLocalized(v) })} />
      <LocalizedField label={t('ac')} source={source} multiline value={info.ac} onChange={(v) => edit((d) => { d.apartmentInfo.ac = asLocalized(v) })} />
      <LocalizedField label={t('quietHours')} help={t('optionalHide')} source={source} value={info.quietHours} onChange={optional('quietHours')} />

      <h2 className="pt-2 font-display text-lg font-bold text-sea-800">{t('houseRules')}</h2>
      {info.houseRules.map((rule, i) => (
        <div key={i} className="rounded-xl border border-slate-200 p-3">
          <LocalizedField label={`${i + 1}.`} source={source} value={rule} onChange={(v) => edit((d) => { d.apartmentInfo.houseRules[i] = asLocalized(v) })} />
          <button type="button" className="mt-2 text-xs font-semibold text-red-600 hover:underline" onClick={() => edit((d) => { d.apartmentInfo.houseRules.splice(i, 1) })}>
            {t('remove')}
          </button>
        </div>
      ))}
      <button type="button" className="btn-soft" onClick={() => edit((d) => { d.apartmentInfo.houseRules.push(asLocalized({ [source]: '' })) })}>
        {t('addRule')}
      </button>
    </>
  )
}

const SECTION_LABEL: Record<SectionPage, StringKey> = {
  restaurants: 'secRestaurants',
  beaches: 'secBeaches',
  activities: 'secActivities',
  shops: 'secShops',
  ferry: 'secFerry',
  contacts: 'secContacts',
}

type CardView = { id: string; title: string; category?: string; description?: string; heading?: string; image?: string; maps?: string }

/** Pages of the recommendations step: one category per page. */
export const SECTION_PAGES = [...OPTIONAL_SECTIONS, 'contacts'] as const
type SectionPage = (typeof SECTION_PAGES)[number]

const SECTION_ICON: Record<SectionPage, IconName> = {
  restaurants: 'restaurant',
  beaches: 'beach',
  activities: 'compass',
  shops: 'shop',
  ferry: 'ferry',
  contacts: 'phone',
}

/** Recommendations, one category per page: each place shown like guests see it
 *  (logo, name, type, full description, map link), with an on/off switch. */
function Sections({ data, edit, page, source }: EditProps & { page: number }) {
  const island = islands[data.island]
  const lang: Lang = ownerLang === 'en' ? 'en' : 'hr'
  const excluded = useMemo(() => new Set(data.exclude ?? []), [data.exclude])
  const hidden = new Set(data.hiddenSections ?? [])
  const key = SECTION_PAGES[page]
  /** Guest-guide text in the owner's language, falling back to English like the guest page does. */
  const u = (k: string) => ui[lang][k as UIKey] ?? ui.en[k as UIKey] ?? k

  const cards: CardView[] = !island || key === 'ferry'
    ? []
    : key === 'contacts'
      ? island.contacts.map((c: Contact) => ({
          id: c.id,
          title: typeof c.label === 'object' ? tx(c.label, lang) : (c.label ?? ui[lang][c.labelKey as UIKey] ?? c.labelKey),
          heading: c.section ? tx(c.section, lang) : undefined,
          maps: c.maps,
        }))
      : (island[key] as PlaceCard[]).map((c) => ({
          id: c.id,
          title: typeof c.name === 'string' ? c.name : tx(c.name, lang),
          // Beach cards carry a leftover type in the data; guests never see it, so neither does the owner.
          category: key === 'beaches' ? undefined : ui[lang][`cat.${c.category}` as UIKey],
          description: tx(c.description, lang),
          heading: c.section ? tx(c.section, lang) : undefined,
          image: c.image,
          maps: c.maps,
        }))

  const toggleSection = (k: OptionalSection) =>
    edit((d) => {
      const set = new Set(d.hiddenSections ?? [])
      if (set.has(k)) set.delete(k)
      else set.add(k)
      d.hiddenSections = OPTIONAL_SECTIONS.filter((x) => set.has(x))
    })
  const toggleCard = (cardId: string) =>
    edit((d) => {
      const set = new Set(d.exclude ?? [])
      if (set.has(cardId)) set.delete(cardId)
      else set.add(cardId)
      d.exclude = [...set]
    })

  const on = key === 'contacts' || !hidden.has(key)
  const kept = cards.filter((c) => !excluded.has(c.id)).length

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{page + 1}/{SECTION_PAGES.length}</p>
          <h2 className="font-fraunces text-2xl font-medium text-ink">
            {t(SECTION_LABEL[key])}
            {cards.length > 0 && <span className="ml-2 font-hanken text-sm font-normal text-slate-500">{kept}/{cards.length}</span>}
          </h2>
        </div>
        {key !== 'contacts' && (
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-600">
            {t('showSection')}
            <Switch on={on} onChange={() => toggleSection(key)} label={t('showSection')} />
          </label>
        )}
      </div>
      {page === 0 && <p className="text-sm text-slate-600">{t('sectionsLead')}</p>}
      {key === 'ferry' && island && on && (
        <article className="max-w-2xl rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="font-display text-lg font-bold text-sea-800">{u('ferry.title')}</h3>
          <p className="text-sm text-slate-500">{island.arrival ? tx(island.arrival.subtitle, lang) : u('ferry.subtitle')}</p>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">{island.arrival ? tx(island.arrival.description, lang) : u('ferry.description')}</p>
          <div className="mt-4 space-y-2">
            {island.arrivalLinks.map((l) => (
              <a key={l.id} href={l.url} target="_blank" rel="noreferrer" className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-ink hover:bg-sea-50">
                <span className="flex items-center gap-2"><Icon name={l.icon ?? 'ferry'} className="h-5 w-5 text-sea-500" />{l.label ? tx(l.label, lang) : u(l.labelKey as UIKey)}</span>
                <span aria-hidden>↗</span>
              </a>
            ))}
          </div>
          <p className="mt-4 rounded-xl bg-shell-100 px-4 py-3 text-xs leading-relaxed text-slate-600">{island.arrival?.note ? tx(island.arrival.note, lang) : u('ferry.checkNote')}</p>
        </article>
      )}

      {on && key !== 'ferry' && <OwnPlaces section={key as OwnSection} data={data} edit={edit} source={source} />}
      {on && cards.length > 0 && (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {cards.map((c) => {
            const inc = !excluded.has(c.id)
            return (
              <article
                key={c.id}
                className={`flex flex-col rounded-2xl border p-4 transition ${inc ? 'border-slate-200 bg-white shadow-sm' : 'border-dashed border-slate-300 bg-slate-50 opacity-60'}`}
              >
                <div className="flex items-start gap-3">
                  <div className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                    {c.image ? <img src={c.image} alt="" loading="lazy" className="h-full w-full object-contain p-1" /> : <Icon name={SECTION_ICON[key]} className="h-5 w-5 text-sea-500" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold leading-tight text-ink">{c.title}</h3>
                    {(c.category || c.heading) && <p className="mt-0.5 text-xs text-slate-500">{c.category ?? c.heading}</p>}
                  </div>
                  <Switch on={inc} onChange={() => toggleCard(c.id)} label={inc ? t('included') : t('excluded')} />
                </div>
                {c.description && <p className="mt-3 text-sm leading-relaxed text-slate-600">{c.description}</p>}
                {c.maps && (
                  <a href={mapsHref(c.maps)} target="_blank" rel="noreferrer" className="mt-auto pt-3 text-xs font-semibold text-sea-700 hover:underline">
                    📍 {t('onMap')}
                  </a>
                )}
              </article>
            )
          })}
        </div>
      )}
    </>
  )
}

/** Small on/off switch (shadcn style). */
function Switch({ on, onChange, label }: { on: boolean; onChange: () => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      title={label}
      onClick={onChange}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sea-100 ${on ? 'bg-ink' : 'bg-slate-300'}`}
    >
      <span className={`inline-block h-5 w-5 rounded-full bg-white shadow transition ${on ? 'translate-x-5' : 'translate-x-0.5'}`} />
    </button>
  )
}
