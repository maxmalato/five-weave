import { describe, expect, it } from 'vitest'
import { resolveLocale } from '../src/lib/locale.ts'

describe('resolveLocale', () => {
  it('usa a lista de idiomas quando existe', () => {
    expect(resolveLocale({ languages: ['en-US', 'pt-BR'], language: 'pt-BR' })).toBe('en')
  })

  it('usa o idioma único quando a lista está vazia', () => {
    expect(resolveLocale({ languages: [], language: 'pt-PT' })).toBe('pt-BR')
  })

  it('usa o padrão (PT-BR) sem nenhuma preferência', () => {
    expect(resolveLocale({})).toBe('pt-BR')
  })
})
