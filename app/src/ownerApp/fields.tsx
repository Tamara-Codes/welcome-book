import { type Lang, type Localized } from '../i18n/types'
import { Field } from './Shell'

/** A Localized value while editing: any subset of languages. */
export type LocalizedDraft = Partial<Record<Lang, string>>

/**
 * Edit one guest-facing text. The owner writes in their own language; changing
 * it drops the other languages so they're re-translated automatically on save.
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
  const v = value ?? {}
  const Input = multiline ? 'textarea' : 'input'
  return (
    <Field label={label} help={help}>
      <Input
        className="input"
        rows={multiline ? 3 : undefined}
        value={v[source] ?? ''}
        onChange={(e) => onChange({ [source]: e.target.value })}
      />
    </Field>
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
