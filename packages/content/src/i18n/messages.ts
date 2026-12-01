import { appName } from './app-name.ts'

/** Idiomas da interface (i18n desde o início). */
export const locales = ['pt-BR', 'en'] as const
export type Locale = (typeof locales)[number]

export const defaultLocale: Locale = 'pt-BR'

/** Textos em PT-BR. As chaves valem para todos os idiomas. */
const ptBR = {
  appName,
  tagline: 'Jogo de alinhar 5 botões. A tela grande é o tapete, e o celular é a sua mão.',
  underConstruction: 'Em construção.',
} as const

export type MessageKey = keyof typeof ptBR
export type Messages = Readonly<Record<MessageKey, string>>

const en: Messages = {
  appName,
  tagline:
    'A game about lining up 5 buttons. The big screen is the rug, and your phone is your hand.',
  underConstruction: 'Under construction.',
}

export const messages: Readonly<Record<Locale, Messages>> = { 'pt-BR': ptBR, en }

/**
 * Escolhe o idioma a partir das preferências do aparelho (por exemplo `navigator.languages`).
 * Qualquer variante de português vira PT-BR; qualquer outro idioma reconhecido vira inglês.
 * Sem preferência reconhecida, usa o inglês (mais universal); lista vazia usa o padrão.
 */
export function pickLocale(preferred: readonly string[]): Locale {
  if (preferred.length === 0) return defaultLocale
  for (const tag of preferred) {
    const language = tag.trim().toLowerCase().split('-')[0]
    if (language === 'pt') return 'pt-BR'
    if (language === 'en') return 'en'
  }
  return 'en'
}
