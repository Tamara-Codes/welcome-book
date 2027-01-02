import { useState } from 'react'
import { islands, type Contact, type PlaceCard, type Property } from '../data/content'
import type { Lang, Localized } from '../i18n/types'
import { ui, type UIKey } from '../i18n/ui'
import { mapsHref } from '../lib/links'
import { Field } from './Shell'
import { Select } from './Select'
import { ownerLang, t } from './i18n'

/** Sections where owners can add their own places. */
export type OwnSection = 'restaurants' | 'beaches' | 'activities' | 'shops' | 'contacts'

/** Place types an owner can pick per section: exactly the types the towns' own cards use
 *  (most common first), so owners see e.g. playground, petrol station and EV charging too. */
const CATEGORIES = (() => {
  const out: Record<'restaurants' | 'activities' | 'shops', string[]> = { restaurants: [], activities: [], shops: [] }
  for (const key of Object.keys(out) as (keyof typeof out)[]) {
    const count = new Map<string, number>()
    for (const island of Object.values(islands)) for (const c of island[key]) count.set(c.category, (count.get(c.category) ?? 0) + 1)
    out[key] = [...count.entries()].sort((x, y) => y[1] - x[1]).map(([c]) => c)
  }
  return out
})()

type Draft = { id: string | null; name: string; category: string; description: string; maps: string; phone: string }

const emptyDraft = (section: OwnSection): Draft => ({
  id: null,
  name: '',
  category: section === 'beaches' ? 'barCafe' : section === 'contacts' ? '' : CATEGORIES[section][0],
  description: '',
  maps: '',
  phone: '',
})

/** Only Google Maps links are accepted (full link, share link or short link). */
const GOOGLE_MAPS = /^https:\/\/((www\.)?google\.[a-z.]+\/maps|maps\.google\.[a-z.]+|maps\.app\.goo\.gl|goo\.gl\/maps|g\.co\/kgs|g\.page)(\/|\?|$)/i
const isMapsLink = (v: string) => GOOGLE_MAPS.test(v.trim())

const newId = () => `own-${Math.random().toString(36).slice(2, 9)}`
const catLabel = (c: string) => ui[ownerLang === 'en' ? 'en' : 'hr'][`cat.${c}` as UIKey] ?? c

/** The owner's own places for one recommendations page: list, add, edit, remove. */
export function OwnPlaces({ section, data, edit, source }: { section: OwnSection; data: Property; edit: (fn: (d: Property) => void) => void; source: Lang }) {
  const [form, setForm] = useState<Draft | null>(null)
  const isContact = section === 'contacts'
  const list = (data.extra?.[section] ?? []) as (PlaceCard | Contact)[]

  const put = (next: (PlaceCard | Contact)[]) =>
    edit((d) => {
      d.extra = { ...(d.extra ?? {}), [section]: next.length ? next : undefined }
      if (!Object.values(d.extra).some(Boolean)) delete d.extra
    })

  function startEdit(item: PlaceCard | Contact) {
    const place = item as PlaceCard
    const contact = item as Contact
    setForm({
      id: item.id,
      name: isContact ? String(contact.label ?? '') : typeof place.name === 'string' ? place.name : (place.name[source] ?? ''),
      category: isContact ? '' : place.category,
      description: isContact ? '' : (place.description?.[source] ?? ''),
      maps: item.maps ?? '',
      phone: item.phone ?? '',
    })
  }

  function save() {
    if (!form || !formOk) return
    const maps = form.maps.trim()
    const old = list.find((x) => x.id === form.id)
    let item: PlaceCard | Contact
    if (isContact) {
      item = { id: form.id ?? newId(), labelKey: 'contacts.host', label: form.name.trim(), phone: form.phone.trim() || undefined, maps: maps || undefined, icon: 'phone' }
    } else {
      const oldPlace = old as PlaceCard | undefined
      // Unchanged text keeps its translations; changed text is re-translated on save.
      const same = (prev: Localized | undefined, text: string) => (prev && (prev[source] ?? '') === text.trim() ? prev : ({ [source]: text.trim() } as Localized))
      item = {
        id: form.id ?? newId(),
        name: form.name.trim(),
        category: form.category,
        gradient: '',
        description: same(oldPlace?.description, form.description),
        maps,
      }
    }
    put(old ? list.map((x) => (x.id === item.id ? item : x)) : [...list, item])
    setForm(null)
  }

  const mapsOk = isMapsLink(form?.maps ?? '')
  const formOk = !!form && form.name.trim().length >= 2 && (isContact ? (!form.maps.trim() || mapsOk) : mapsOk && form.description.trim().length > 0)
  const title = (x: PlaceCard | Contact) => (isContact ? String((x as Contact).label ?? '') : typeof (x as PlaceCard).name === 'string' ? ((x as PlaceCard).name as string) : ((x as PlaceCard).name as Localized)[source] ?? '')

  return (
    <div className="space-y-3">
      {list.length > 0 && <h3 className="pt-2 font-display text-lg font-bold text-sea-800">{t('ownPlaces')}</h3>}

      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {list.map((x) => {
          const p = x as PlaceCard
          return (
            <article key={x.id} className="flex flex-col rounded-2xl border border-sea-200 bg-sea-50/40 p-4 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h4 className="font-semibold leading-tight text-ink">{title(x)}</h4>
                  {!isContact && section !== 'beaches' && <p className="mt-0.5 text-xs text-slate-500">{catLabel(p.category)}</p>}
                </div>
                <span className="shrink-0 rounded-full bg-sea-100 px-2 py-0.5 text-[11px] font-semibold text-sea-700">{t('yours')}</span>
              </div>
              {!isContact && p.description?.[source] && <p className="mt-3 text-sm leading-relaxed text-slate-600">{p.description[source]}</p>}
              {isContact && x.phone && <p className="mt-2 text-sm text-slate-600">{x.phone}</p>}
              {x.maps && (
                <a href={mapsHref(x.maps)} target="_blank" rel="noreferrer" className="mt-2 text-xs font-semibold text-sea-700 hover:underline">📍 {t('onMap')}</a>
              )}
              <div className="mt-auto flex gap-4 pt-3 text-xs font-semibold">
                <button type="button" className="text-sea-700 hover:underline" onClick={() => startEdit(x)}>{t('edit')}</button>
                <button type="button" className="text-red-600 hover:underline" onClick={() => { put(list.filter((y) => y.id !== x.id)); if (form?.id === x.id) setForm(null) }}>{t('remove')}</button>
              </div>
            </article>
          )
        })}
      </div>

      {form ? (
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <Field label={t(isContact ? 'ownContactName' : 'ownName')}>
            <input className="input" maxLength={80} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoFocus />
          </Field>
          {!isContact && section !== 'beaches' && (
            <Field label={t('ownType')}>
              <Select value={form.category} ariaLabel={t('ownType')} options={CATEGORIES[section].map((c) => ({ value: c, label: catLabel(c) }))} onChange={(v) => setForm({ ...form, category: v })} />
            </Field>
          )}
          {!isContact && (
            <Field label={t('ownDescription')}>
              <textarea className="input" rows={3} maxLength={600} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </Field>
          )}
          {isContact && (
            <Field label={t('ownPhone')}>
              <input className="input" type="tel" maxLength={40} placeholder="+385 91 123 4567" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </Field>
          )}
          <Field label={t('ownMaps')} help={t(isContact ? 'optional' : 'ownMapsHelp')}>
            <input className="input" type="url" maxLength={500} placeholder="https://maps.app.goo.gl/…" value={form.maps} onChange={(e) => setForm({ ...form, maps: e.target.value })} />
          </Field>
          {form.maps.trim() && !mapsOk && <p className="-mt-2 text-sm text-red-600">{t('ownMapsInvalid')}</p>}
          <div className="flex gap-2">
            <button type="button" className="btn-primary" disabled={!formOk} onClick={save}>{t('ownSave')}</button>
            <button type="button" className="btn-sand" onClick={() => setForm(null)}>{t('cancel')}</button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className="btn-sand" onClick={() => setForm(emptyDraft(section))}>+ {t(isContact ? 'ownAddContact' : 'ownAdd')}</button>
          {list.length === 0 && <span className="text-sm text-slate-500">{t(isContact ? 'ownContactsLead' : 'ownPlacesLead')}</span>}
        </div>
      )}
    </div>
  )
}
