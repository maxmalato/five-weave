import { describe, expect, it } from 'vitest'
import { appName, defaultLocale, locales, messages, pickLocale } from '../src/index.ts'

describe('i18n', () => {
  it('tem as mesmas chaves em todos os idiomas', () => {
    const keysOf = (locale: (typeof locales)[number]) => Object.keys(messages[locale]).sort()
    for (const locale of locales) {
      expect(keysOf(locale)).toEqual(keysOf(defaultLocale))
    }
  })

  it('não tem texto vazio', () => {
    for (const locale of locales) {
      for (const text of Object.values(messages[locale])) {
        expect(text.trim()).not.toBe('')
      }
    }
  })

  it('usa a constante appName em todos os idiomas', () => {
    for (const locale of locales) {
      expect(messages[locale].appName).toBe(appName)
    }
  })
})

describe('pickLocale', () => {
  it.each([
    [['pt-BR'], 'pt-BR'],
    [['pt-PT'], 'pt-BR'],
    [['PT'], 'pt-BR'],
    [['en-US'], 'en'],
    [['fr-FR', 'pt-BR'], 'pt-BR'],
    [['de-DE', 'en-GB', 'pt-BR'], 'en'],
    [['es-ES'], 'en'],
    [[], 'pt-BR'],
  ] as const)('%j → %s', (preferred, expected) => {
    expect(pickLocale(preferred)).toBe(expected)
  })
})
