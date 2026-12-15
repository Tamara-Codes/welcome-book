/** Guide languages — keep in sync with LANGUAGES in src/i18n/types.ts. */
export const LANGS = ['en', 'hr', 'de', 'it', 'sl', 'pl', 'cs', 'hu', 'sk'] as const
export type Lang = (typeof LANGS)[number]

export const LANG_NAMES: Record<Lang, string> = {
  en: 'English', hr: 'Croatian', de: 'German', it: 'Italian', sl: 'Slovenian',
  pl: 'Polish', cs: 'Czech', hu: 'Hungarian', sk: 'Slovak',
}

export function isLang(x: unknown): x is Lang {
  return typeof x === 'string' && (LANGS as readonly string[]).includes(x)
}
