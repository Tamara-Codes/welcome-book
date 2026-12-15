import { useCallback, useEffect, useMemo, useState } from 'react'
import { upload } from '@vercel/blob/client'
import {
  islands,
  OPTIONAL_SECTIONS,
  type Apartment,
  type Contact,
  type OptionalSection,
  type PlaceCard,
  type Property,
} from '../data/content'
import { LANGUAGES, LANGUAGE_LABELS, tx, type Lang, type Localized } from '../i18n/types'
import { guideUrl } from '../product'
import { api, type OwnerPropertyDetail } from './api'
import { asLocalized, LocalizedField, TextField, type LocalizedDraft } from './fields'
import { navigate } from './nav'
import { StatusPanel } from './StatusPanel'
import { QrDownloads } from './QrDownloads'
import { CardRequest } from './CardRequest'
import { ErrorNote, Field, Shell } from './Shell'
import { t, type StringKey } from './i18n'

/* ============================================================================
 *  ✏️  GUIDE EDITOR — /app/guide/<id>
 *  Four tabs over one draft `Property`. Save sends the whole object; the
 *  server validates, auto-translates and (if live) republishes it.
 * ========================================================================== */

type Tab = 'basics' | 'info' | 'apartments' | 'sections'
const TABS: { key: Tab; label: StringKey }[] = [
  { key: 'basics', label: 'tabBasics' },
  { key: 'info', label: 'tabInfo' },
  { key: 'apartments', label: 'tabApartments' },
  { key: 'sections', label: 'tabSections' },
]

const GRADIENTS = ['from-sea-400 to-sea-600', 'from-sea-300 to-sea-500', 'from-sea-500 to-sea-700', 'from-sand-300 to-sea-400']

export function Editor({ id }: { id: string }) {
  const [row, setRow] = useState<OwnerPropertyDetail | null>(null)
  const [data, setData] = useState<Property | null>(null)
  const [source, setSource] = useState<Lang>('hr')
  const [tab, setTab] = useState<Tab>('basics')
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

  /** Apply an edit to a copy of the draft. */
  function edit(fn: (d: Property) => void) {
    setData((prev) => {
      if (!prev) return prev
      const next = structuredClone(prev)
      fn(next)
      return next
    })
    setDirty(true)
    setNotice(null)
  }

  async function save() {
    if (!data) return
    setSaving(true)
    setNotice(null)
    try {
      const r = await api.saveProperty(id, data, source)
      setRow(r)
      setData(r.data)
      setDirty(false)
      setNotice(r.translationPending ? { kind: 'warn', text: t('translationPending') } : { kind: 'ok', text: t('saved') })
    } catch {
      setNotice({ kind: 'error', text: t('genericError') })
    } finally {
      setSaving(false)
    }
  }

  if (missing) return <Shell signedIn><ErrorNote text={t('notFound')} /></Shell>
  if (!row || !data) return <Shell signedIn><p className="text-sm text-slate-500">{t('loading')}</p></Shell>

  return (
    <Shell signedIn>
      <button className="text-sm font-semibold text-sea-700 hover:underline" onClick={() => navigate('')}>{t('backToGuides')}</button>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="section-title">{data.property.name}</h1>
          <p className="font-mono text-xs text-slate-500">{guideUrl(row.slug).replace(/^https?:\/\//, '')}</p>
        </div>
        <a className="btn-soft" href={`/app/preview/${id}`} target="_blank" rel="noreferrer" title={t('previewHelp')}>
          {t('preview')} ↗
        </a>
      </div>

      <StatusPanel row={row} dirty={dirty} onRefresh={refresh}>
        <QrDownloads slug={row.slug} name={data.property.name} />
        <CardRequest row={row} onDone={refresh} />
      </StatusPanel>

      <div className="mt-6 flex items-center gap-2 text-sm">
        <span className="text-slate-600">{t('writeIn')}:</span>
        <select className="rounded-lg border border-sand-200 bg-white px-2 py-1" value={source} onChange={(e) => { setSource(e.target.value as Lang); setDirty(true) }}>
          {LANGUAGES.map((l) => <option key={l} value={l}>{LANGUAGE_LABELS[l].label}</option>)}
        </select>
      </div>
      <p className="mt-1 text-xs text-slate-500">{t('translationsHelp')}</p>

      <nav className="no-scrollbar mt-4 flex gap-1 overflow-x-auto border-b border-sand-200">
        {TABS.map((x) => (
          <button
            key={x.key}
            className={`whitespace-nowrap px-3 py-2 text-sm font-semibold ${tab === x.key ? 'border-b-2 border-sea-600 text-sea-700' : 'text-slate-500'}`}
            onClick={() => setTab(x.key)}
          >
            {t(x.label)}
          </button>
        ))}
      </nav>

      <div className="card mt-4 space-y-4 p-5 pb-6">
        {tab === 'basics' && <Basics data={data} edit={edit} source={source} />}
        {tab === 'info' && <Info data={data} edit={edit} source={source} />}
        {tab === 'apartments' && <Apartments data={data} edit={edit} source={source} />}
        {tab === 'sections' && <Sections data={data} edit={edit} />}
      </div>

      <div className="h-24" />
      <div className="fixed inset-x-0 bottom-0 border-t border-sand-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3 px-4 py-3">
          <span className={`text-sm ${notice?.kind === 'error' ? 'text-red-600' : notice?.kind === 'warn' ? 'text-amber-700' : 'text-slate-500'}`}>
            {saving ? t('saving') : notice ? notice.text : dirty ? t('unsaved') : ''}
          </span>
          <button className="btn-primary" onClick={save} disabled={saving || !dirty}>{t('save')}</button>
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
      <h2 className="pt-2 font-display text-lg font-bold text-sea-800">{t('hostSection')}</h2>
      <TextField label={t('hostName')} value={data.host.name} onChange={(v) => edit((d) => { d.host.name = v })} />
      <TextField label={t('hostPhone')} type="tel" value={data.host.phone} onChange={(v) => edit((d) => { d.host.phone = v })} />
      <TextField label={t('hostWhatsapp')} mono value={data.host.whatsapp} onChange={(v) => edit((d) => { d.host.whatsapp = v.replace(/\D/g, '') })} />
      <TextField label={t('hostEmail')} type="email" value={data.host.email} onChange={(v) => edit((d) => { d.host.email = v })} />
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
        <div key={i} className="rounded-xl border border-sand-100 p-3">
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

function Apartments({ data, edit, source }: EditProps) {
  const [uploading, setUploading] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const num = (v: string) => (v === '' ? 0 : Math.max(0, Number(v) || 0))

  async function uploadPhoto(i: number, file: File) {
    setUploading(i)
    setError(null)
    try {
      const blob = await upload(`apartments/${file.name}`, file, { access: 'public', handleUploadUrl: '/api/upload' })
      edit((d) => { d.apartments[i].image = blob.url })
    } catch {
      setError(t('genericError'))
    } finally {
      setUploading(null)
    }
  }

  return (
    <>
      {data.apartments.length === 0 && <p className="text-sm text-slate-500">{t('noApartmentsHelp')}</p>}
      {data.apartments.map((apt, i) => (
        <div key={apt.id} className="space-y-3 rounded-xl border border-sand-100 p-4">
          <TextField
            label={t('aptName')}
            value={typeof apt.name === 'string' ? apt.name : tx(apt.name, source)}
            onChange={(v) => edit((d) => { d.apartments[i].name = v })}
          />
          <div className="grid grid-cols-2 gap-3">
            <TextField label={t('aptCapacity')} type="number" value={apt.capacity} onChange={(v) => edit((d) => { d.apartments[i].capacity = Math.max(1, num(v)) })} />
            <TextField label={t('aptBedrooms')} type="number" value={apt.bedrooms} onChange={(v) => edit((d) => { d.apartments[i].bedrooms = num(v) })} />
            <TextField label={t('aptPriceFrom')} type="number" value={apt.priceFrom ?? ''} onChange={(v) => edit((d) => { if (v === '') delete d.apartments[i].priceFrom; else d.apartments[i].priceFrom = num(v) })} />
            <TextField label={t('aptCleaning')} type="number" value={apt.cleaningFee} onChange={(v) => edit((d) => { d.apartments[i].cleaningFee = num(v) })} />
          </div>
          <LocalizedField label={t('aptDescription')} source={source} multiline value={apt.description} onChange={(v) => edit((d) => { d.apartments[i].description = asLocalized(v) })} />
          <Field label={t('aptPhoto')}>
            <div className="flex items-center gap-3">
              {apt.image && <img src={apt.image} alt="" className="h-16 w-24 rounded-lg object-cover" />}
              <label className="btn-sand cursor-pointer">
                {uploading === i ? t('aptPhotoUploading') : t('aptPhotoUpload')}
                <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => e.target.files?.[0] && uploadPhoto(i, e.target.files[0])} />
              </label>
            </div>
          </Field>
          <button type="button" className="text-xs font-semibold text-red-600 hover:underline" onClick={() => edit((d) => { d.apartments.splice(i, 1) })}>
            {t('remove')}
          </button>
        </div>
      ))}
      <ErrorNote text={error} />
      <button
        type="button"
        className="btn-soft"
        onClick={() =>
          edit((d) => {
            const n = d.apartments.length + 1
            const apt: Apartment = {
              id: `a${Date.now().toString(36)}`,
              name: source === 'hr' ? `Apartman ${n}` : `Apartment ${n}`,
              capacity: 4,
              bedrooms: 1,
              amenities: ['wifi', 'ac', 'kitchen'],
              description: { [source]: '' } as Localized,
              prices: [],
              cleaningFee: 0,
              gradient: GRADIENTS[n % GRADIENTS.length],
            }
            d.apartments.push(apt)
          })
        }
      >
        {t('addApartment')}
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

function Sections({ data, edit }: Omit<EditProps, 'source'>) {
  const island = islands[data.island]
  const lang: Lang = 'hr'
  const excluded = useMemo(() => new Set(data.exclude ?? []), [data.exclude])
  const hidden = new Set(data.hiddenSections ?? [])

  const cardsFor = (key: OptionalSection | 'contacts'): { id: string; title: string }[] => {
    if (!island) return []
    if (key === 'ferry') return []
    if (key === 'contacts')
      return island.contacts.map((c: Contact) => ({ id: c.id, title: typeof c.label === 'object' ? tx(c.label, lang) : (c.label ?? c.labelKey) }))
    return (island[key] as PlaceCard[]).map((c) => ({ id: c.id, title: typeof c.name === 'string' ? c.name : tx(c.name, lang) }))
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
      <p className="text-sm text-slate-600">{t('sectionsHelp')}</p>
      {([...OPTIONAL_SECTIONS, 'contacts'] as const).map((key) => {
        const cards = cardsFor(key)
        const on = key === 'contacts' || !hidden.has(key)
        const kept = cards.filter((c) => !excluded.has(c.id)).length
        return (
          <details key={key} className="rounded-xl border border-sand-100 p-3">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
              <span className="font-semibold text-slate-800">
                {t(SECTION_LABEL[key])}
                {cards.length > 0 && <span className="ml-2 text-xs font-normal text-slate-500">{kept}/{cards.length} {t('places')}</span>}
              </span>
              {key !== 'contacts' && (
                <label className="flex items-center gap-2 text-sm" onClick={(e) => e.stopPropagation()}>
                  <input type="checkbox" checked={on} onChange={() => toggleSection(key)} />
                  {t('showSection')}
                </label>
              )}
            </summary>
            {on && cards.length > 0 && (
              <ul className="mt-3 space-y-1">
                {cards.map((c) => (
                  <li key={c.id}>
                    <label className="flex items-center gap-2 text-sm text-slate-700">
                      <input type="checkbox" checked={!excluded.has(c.id)} onChange={() => toggleCard(c.id)} />
                      {c.title}
                    </label>
                  </li>
                ))}
              </ul>
            )}
          </details>
        )
      })}
    </>
  )
}
