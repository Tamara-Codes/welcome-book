import { useState } from 'react'
import { LANGUAGES, LANGUAGE_LABELS, type Lang, type Localized } from '../i18n/types'
import { Field } from './Shell'
import { t } from './i18n'

/** A Localized value while editing: any subset of languages. */
export type LocalizedDraft = Partial<Record<Lang, string>>

/**
 * Edit one guest-facing text. The owner writes in their own language; changing
 * it drops the other languages so they're re-translated on save. Other
 * languages can be opened and corrected by hand (kept until the source changes).
 */
export function LocalizedField({
  label,
  value,
  onChange,
  source,
  multiline = false,
  help,
}: {
  label: string
  value: LocalizedDraft | undefined
  onChange: (next: LocalizedDraft) => void
  source: Lang
  multiline?: boolean
  help?: string
}) {
  const [open, setOpen] = useState(false)
  const v = value ?? {}
  const Input = multiline ? 'textarea' : 'input'
  const others = LANGUAGES.filter((l) => l !== source)

  return (
    <div>
      <Field label={label} help={help}>
        <Input
          className="input"
          rows={multiline ? 3 : undefined}
          value={v[source] ?? ''}
          onChange={(e) => onChange({ [source]: e.target.value })}
        />
      </Field>
      <button type="button" className="mt-1 text-xs font-semibold text-sea-700 hover:underline" onClick={() => setOpen(!open)}>
        {open ? '▾' : '▸'} {t('otherLangs')}
      </button>
      {open && (
        <div className="mt-2 space-y-2 rounded-xl bg-shell-100 p-3">
          <p className="text-xs text-slate-500">{t('otherLangsHelp')}</p>
          {others.map((lang) => (
            <label key={lang} className="flex items-start gap-2">
              <span className="w-24 shrink-0 pt-2 text-xs font-semibold text-slate-500">{LANGUAGE_LABELS[lang].label}</span>
              <Input
                className="input"
                rows={multiline ? 2 : undefined}
                value={v[lang] ?? ''}
                placeholder={t('notTranslatedYet')}
                onChange={(e) => {
                  const next = { ...v }
                  if (e.target.value) next[lang] = e.target.value
                  else delete next[lang]
                  onChange(next)
                }}
              />
            </label>
          ))}
        </div>
      )}
    </div>
  )
}

export function TextField({
  label,
  value,
  onChange,
  help,
  type = 'text',
  mono = false,
}: {
  label: string
  value: string | number | undefined
  onChange: (v: string) => void
  help?: string
  type?: string
  mono?: boolean
}) {
  return (
    <Field label={label} help={help}>
      <input className={`input ${mono ? 'font-mono' : ''}`} type={type} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
    </Field>
  )
}

/** Cast helper: editor drafts may be partial; the server fills the rest. */
export const asLocalized = (v: LocalizedDraft) => v as Localized
