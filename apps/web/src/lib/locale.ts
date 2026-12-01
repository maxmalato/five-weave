import { pickLocale, type Locale } from '@five-weave/content'

/** O que lemos do `navigator` para escolher o idioma. */
export interface LanguagePreferences {
  readonly languages?: readonly string[]
  readonly language?: string
}

/** Idioma da interface a partir das preferências do navegador. */
export function resolveLocale(preferences: LanguagePreferences): Locale {
  const { languages, language } = preferences
  if (languages !== undefined && languages.length > 0) return pickLocale(languages)
  return pickLocale(language === undefined ? [] : [language])
}
