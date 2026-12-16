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
import { parsePhoneNumberFromString } from 'libphonenumber-js/min'
import { guideUrl } from '../product'
import { api, type OwnerPropertyDetail } from './api'
import { asLocalized, LocalizedField, TextField, type LocalizedDraft } from './fields'
import { navigate } from './nav'
import { StatusPanel } from './StatusPanel'
import { QrDownloads } from './QrDownloads'
import { CardRequest } from './CardRequest'
import { ErrorNote, Shell } from './Shell'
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

type Step = 'welcome' | 'host' | 'stay' | 'sections' | 'publish'
const STEPS: { key: Step; label: StringKey }[] = [
  { key: 'welcome', label: 'stepWelcome' },
  { key: 'host', label: 'stepHost' },
  { key: 'stay', label: 'stepStay' },
  { key: 'sections', label: 'stepSections' },
  { key: 'publish', label: 'stepPublish' },
]


export function Editor({ id }: { id: string }) {
  const [row, setRow] = useState<OwnerPropertyDetail | null>(null)
  const [data, setData] = useState<Property | null>(null)
  const [source, setSource] = useState<Lang>('hr')
  const [step, setStep] = useState<Step>('welcome')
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
        setPhoneRaw(r.data.host.whatsapp ? `+${r.data.host.whatsapp}` : r.data.host.phone)
        // Live guides open on the status step (link, QR, paid until).
        if (r.status !== 'draft') setStep('publish')
      })
      .catch(() => setMissing(true))
  }, [id])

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
        const r = await api.saveProperty(id, draft, sourceRef.current)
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
  function goTo(next: Step) {
    // The host step needs a valid number before moving forward.
    const forward = STEPS.findIndex((x) => x.key === next) > STEPS.findIndex((x) => x.key === step)
    if (step === 'host' && forward && !hostNumberOk(phoneRaw)) {
      setPhoneTouched(true)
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

  return (
    <Shell signedIn>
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
        {step === 'sections' && <Sections data={data} edit={edit} />}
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
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3 px-4 py-3">
          <button className="btn-sand" disabled={!prev} onClick={() => prev && goTo(prev.key)}>← {t('backStep')}</button>
          <span className={`min-w-0 flex-1 truncate text-center text-xs ${notice?.kind === 'error' ? 'text-red-600' : notice?.kind === 'warn' ? 'text-amber-700' : 'text-slate-500'}`}>
            {saving ? t('saving') : notice ? notice.text : dirty ? t('unsaved') : ''}
          </span>
          {next ? (
            <button className="btn-primary" onClick={() => goTo(next.key)}>{t('next')} →</button>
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

/** One number for calls and WhatsApp: stored as `whatsapp` (digits) and `phone` (+digits),
 *  only once it is a valid number. */
function Host({ data, edit, raw, setRaw, showError }: Omit<EditProps, 'source'> & { raw: string; setRaw: (v: string) => void; showError: boolean }) {
  const parsed = parsePhone(raw)
  const error = !raw.trim() ? t('phoneRequired') : parsed ? null : t('phoneInvalid')
  return (
    <>
      <TextField label={t('hostName')} value={data.host.name} onChange={(v) => edit((d) => { d.host.name = v })} />
      <TextField
        label={t('hostNumber')}
        help={t('hostNumberHelp')}
        type="tel"
        value={raw}
        onChange={(v) => {
          setRaw(v)
          const p = parsePhone(v)
          if (p) edit((d) => { d.host.whatsapp = p.number.replace(/^\+/, ''); d.host.phone = p.number })
        }}
      />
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

const SECTION_LABEL: Record<OptionalSection | 'contacts', StringKey> = {
  restaurants: 'secRestaurants',
  beaches: 'secBeaches',
  activities: 'secActivities',
  shops: 'secShops',
  ferry: 'secFerry',
  contacts: 'secContacts',
}

type CardView = { id: string; title: string; description?: string; heading?: string; price?: string; image?: string; meta: string[] }

/** Recommendations: every place in the town shown in full; owners switch off what they don't want. */
function Sections({ data, edit }: Omit<EditProps, 'source'>) {
  const island = islands[data.island]
  const lang: Lang = ownerLang === 'en' ? 'en' : 'hr'
  const excluded = useMemo(() => new Set(data.exclude ?? []), [data.exclude])
  const hidden = new Set(data.hiddenSections ?? [])

  const cardsFor = (key: OptionalSection | 'contacts'): CardView[] => {
    if (!island || key === 'ferry') return []
    if (key === 'contacts')
      return island.contacts.map((c: Contact) => ({
        id: c.id,
        title: typeof c.label === 'object' ? tx(c.label, lang) : (c.label ?? c.labelKey),
        heading: c.section ? tx(c.section, lang) : undefined,
        meta: [c.phone, c.website?.replace(/^https?:\/\//, '')].filter((x): x is string => Boolean(x)),
      }))
    return (island[key] as PlaceCard[]).map((c) => ({
      id: c.id,
      title: typeof c.name === 'string' ? c.name : tx(c.name, lang),
      description: tx(c.description, lang),
      heading: c.section ? tx(c.section, lang) : undefined,
      price: c.price ? tx(c.price, lang) : undefined,
      image: c.image,
      meta: [c.phone, c.website?.replace(/^https?:\/\//, '')].filter((x): x is string => Boolean(x)),
    }))
  }

  const toggleSection = (key: OptionalSection) =>
    edit((d) => {
      const set = new Set(d.hiddenSections ?? [])
      if (set.has(key)) set.delete(key)
      else set.add(key)
      d.hiddenSections = OPTIONAL_SECTIONS.filter((s) => set.has(s))
    })
  const toggleCard = (cardId: string) =>
    edit((d) => {
      const set = new Set(d.exclude ?? [])
      if (set.has(cardId)) set.delete(cardId)
      else set.add(cardId)
      d.exclude = [...set]
    })

  return (
    <>
      <p className="text-sm text-slate-600">{t('sectionsLead')}</p>
      {([...OPTIONAL_SECTIONS, 'contacts'] as const).map((key) => {
        const cards = cardsFor(key)
        const on = key === 'contacts' || !hidden.has(key)
        const kept = cards.filter((c) => !excluded.has(c.id)).length
        return (
          <section key={key} className="space-y-3 border-t border-slate-200 pt-4 first-of-type:border-0 first-of-type:pt-0">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-fraunces text-xl font-medium text-ink">
                {t(SECTION_LABEL[key])}
                {cards.length > 0 && <span className="ml-2 font-hanken text-xs font-normal text-slate-500">{kept}/{cards.length}</span>}
              </h2>
              {key !== 'contacts' && <Switch on={on} onChange={() => toggleSection(key)} label={t('showSection')} />}
            </div>
            {key === 'ferry' && <p className="text-sm text-slate-500">{t('ferryNote')}</p>}
            {on && cards.map((c, i) => {
              const inc = !excluded.has(c.id)
              return (
                <div key={c.id}>
                  {c.heading && c.heading !== cards[i - 1]?.heading && (
                    <h3 className="mb-2 mt-1 text-xs font-bold uppercase tracking-wide text-slate-500">{c.heading}</h3>
                  )}
                  <div className={`rounded-xl border p-3.5 transition ${inc ? 'border-slate-200 bg-white' : 'border-dashed border-slate-200 bg-slate-50 opacity-60'}`}>
                    <div className="flex items-start gap-3">
                      {c.image && <img src={c.image} alt="" className="h-10 w-10 shrink-0 rounded-lg object-contain" />}
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold text-ink">{c.title}</div>
                        {c.description && <p className="mt-1 text-sm leading-relaxed text-slate-600">{c.description}</p>}
                        {(c.price || c.meta.length > 0) && (
                          <p className="mt-1.5 text-xs text-slate-500">{[c.price, ...c.meta].filter(Boolean).join(' · ')}</p>
                        )}
                      </div>
                      <Switch on={inc} onChange={() => toggleCard(c.id)} label={inc ? t('included') : t('excluded')} />
                    </div>
                  </div>
                </div>
              )
            })}
          </section>
        )
      })}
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
