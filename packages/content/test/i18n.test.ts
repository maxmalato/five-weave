import { describe, expect, it } from 'vitest'
import { stampId } from '@five-weave/engine'
import {
  appName,
  defaultLocale,
  format,
  joinList,
  locales,
  messages,
  pickLocale,
  stampName,
} from '../src/index.ts'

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

describe('textos da interface', () => {
  it('format troca os marcadores e mantém os que não têm valor', () => {
    expect(format('Sua vez, {name}', { name: 'Ana' })).toBe('Sua vez, Ana')
    expect(format('{n} de 5', { n: 4 })).toBe('4 de 5')
    expect(format('Casa {cell}', {})).toBe('Casa {cell}')
  })

  it('os dois idiomas usam os mesmos marcadores em cada texto', () => {
    const marks = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort()
    for (const key of Object.keys(messages['pt-BR']) as (keyof typeof messages.en)[]) {
      expect(marks(messages.en[key]), key).toEqual(marks(messages['pt-BR'][key]))
    }
  })

  it('joinList em PT-BR e em inglês', () => {
    expect(joinList(['Ana'], 'pt-BR')).toBe('Ana')
    expect(joinList(['Ana', 'Bruno'], 'pt-BR')).toBe('Ana e Bruno')
    expect(joinList(['Ana', 'Bruno', 'Carla'], 'en')).toBe('Ana, Bruno and Carla')
  })

  it('nome da estampa concorda em gênero em PT-BR', () => {
    expect(stampName(stampId('star', 'blue'), 'pt-BR')).toBe('Estrela Azul')
    expect(stampName(stampId('star', 'red'), 'pt-BR')).toBe('Estrela Vermelha')
    expect(stampName(stampId('circle', 'red'), 'pt-BR')).toBe('Círculo Vermelho')
    expect(stampName(stampId('chevron', 'yellow'), 'pt-BR')).toBe('Seta Amarela')
    expect(stampName(stampId('star', 'blue'), 'en')).toBe('Blue Star')
  })

  it('os 48 nomes de estampa são distintos em cada idioma', () => {
    for (const locale of locales) {
      const names = new Set(Array.from({ length: 48 }, (_, s) => stampName(s, locale)))
      expect(names.size).toBe(48)
    }
  })
})
