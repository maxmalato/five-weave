import { format, messages, type Locale, type MessageKey } from '@five-weave/content'
import { getContext, setContext } from 'svelte'

/** Idioma da interface. `t` lê o idioma reativo: trocar o idioma redesenha os textos. */
export class I18n {
  locale = $state<Locale>('pt-BR')

  constructor(locale: Locale) {
    this.locale = locale
  }

  t = (key: MessageKey, params?: Readonly<Record<string, string | number>>): string =>
    format(messages[this.locale][key], params)
}

const KEY = Symbol('i18n')

export const provideI18n = (i18n: I18n): I18n => setContext(KEY, i18n)

export function useI18n(): I18n {
  const i18n = getContext<I18n | undefined>(KEY)
  if (i18n === undefined) throw new Error('I18n não foi fornecido (provideI18n).')
  return i18n
}
