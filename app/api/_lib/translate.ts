import { LANGS, LANG_NAMES, isLang, type Lang } from './languages.js'

/* ============================================================================
 *  🌍  AUTO-TRANSLATION — fill every guest-facing text into all 9 languages
 * ----------------------------------------------------------------------------
 *  A "Localized" value is any object whose keys are all language codes
 *  ({ hr: 'Dobro došli', en: 'Welcome' }). The owner app writes only the
 *  owner's own language when they change a text, and keeps any language they
 *  corrected by hand. On save, every Localized value missing a language gets
 *  the missing ones from Gemini, translated from the owner's language.
 *
 *  So: change the source text → all translations are redone; fix one
 *  translation by hand → it stays.
 * ========================================================================== */

type Localized = Partial<Record<Lang, string>>

function isLocalized(v: unknown): v is Localized {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return false
  const keys = Object.keys(v)
  return keys.length > 0 && keys.every((k) => isLang(k) && typeof (v as Record<string, unknown>)[k] === 'string')
}

/** Every Localized object inside `data`, in place (so filling them edits `data`). */
function collect(data: unknown, out: Localized[] = []): Localized[] {
  if (isLocalized(data)) out.push(data)
  else if (Array.isArray(data)) data.forEach((d) => collect(d, out))
  else if (data && typeof data === 'object') Object.values(data).forEach((d) => collect(d, out))
  return out
}

/** True when every Localized value has all 9 languages — safe to publish. */
export function isFullyTranslated(data: unknown): boolean {
  return collect(data).every((l) => LANGS.every((lang) => typeof l[lang] === 'string'))
}

/** Pick the text to translate from: the owner's language, else English, else any. */
function sourceOf(l: Localized, source: Lang): [Lang, string] | null {
  for (const lang of [source, 'en' as Lang, ...LANGS]) {
    const text = l[lang]
    if (typeof text === 'string' && text.trim()) return [lang, text]
  }
  return null
}

/**
 * Fill missing languages in every Localized value of `data` (mutates and
 * returns it). Throws if the translation service fails; the caller keeps
 * the owner's text and reports that translation is pending.
 */
export async function fillTranslations<T>(data: T, source: Lang): Promise<T> {
  const jobs: { l: Localized; from: Lang; text: string; to: Lang[] }[] = []
  for (const l of collect(data)) {
    const missing = LANGS.filter((lang) => typeof l[lang] !== 'string')
    if (!missing.length) continue
    const src = sourceOf(l, source)
    if (!src) {
      missing.forEach((lang) => (l[lang] = '')) // empty text stays empty in every language
      continue
    }
    jobs.push({ l, from: src[0], text: src[1], to: missing })
  }
  if (!jobs.length) return data

  const results = await translateBatch(jobs.map(({ from, text, to }) => ({ from, text, to })))
  jobs.forEach((job, i) => {
    for (const lang of job.to) {
      const t = results[i]?.[lang]
      if (typeof t !== 'string' || !t.trim()) throw new Error(`translation missing for item ${i} (${lang})`)
      job.l[lang] = t
    }
  })
  return data
}

type Job = { from: Lang; text: string; to: Lang[] }

const MODEL = 'gemini-flash-latest'

async function translateBatch(jobs: Job[]): Promise<Partial<Record<Lang, string>>[]> {
  const key = process.env.GEMINI_API_KEY
  if (!key) {
    if (process.env.NODE_ENV === 'production') throw new Error('GEMINI_API_KEY is not set')
    // Local dev without a key: visibly fake translations so the flow can be tested.
    return jobs.map((j) => Object.fromEntries(j.to.map((lang) => [lang, `[${lang}] ${j.text}`])))
  }

  const prompt = `You translate short texts for a holiday-apartment guest guide in Croatia
(house rules, Wi-Fi notes, apartment descriptions, welcome lines).
Translate each item from its source language into every listed target language.
Keep the meaning, tone and any names, numbers, times, prices, URLs and phone
numbers exactly. Natural, friendly, concise. Do not add anything.

Return ONLY a JSON array with one object per item, in the same order, mapping
language code to translation, e.g. [{"de":"...","it":"..."}].

Languages: ${LANGS.map((l) => `${l} = ${LANG_NAMES[l]}`).join(', ')}

Items:
${JSON.stringify(jobs.map((j, i) => ({ item: i, source: j.from, targets: j.to, text: j.text })))}`

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${key}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.2 },
      }),
    },
  )
  if (!res.ok) throw new Error(`Gemini ${res.status}: ${await res.text()}`)
  const body = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] }
  const text = body.candidates?.[0]?.content?.parts?.[0]?.text
  if (!text) throw new Error('Gemini returned no text')
  const parsed = JSON.parse(text) as unknown
  if (!Array.isArray(parsed) || parsed.length !== jobs.length) throw new Error('Gemini returned the wrong shape')
  return parsed as Partial<Record<Lang, string>>[]
}
