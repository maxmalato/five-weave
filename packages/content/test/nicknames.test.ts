import { describe, expect, it } from 'vitest'
import {
  cleanPlayerName,
  pickNickname,
  formatNickname,
  nicknameCount,
  nicknameLists,
  nicknamesSchema,
  parseData,
} from '../src/index.ts'

const indexOf = (pt: string) => nicknameLists.animals.findIndex((a) => a.pt === pt)
const adjective = (m: string) => nicknameLists.adjectives.findIndex((a) => a.pt.m === m)

describe('apelidos', () => {
  it('em PT-BR o adjetivo concorda com o animal', () => {
    expect(
      formatNickname({ adjective: adjective('Atento'), animal: indexOf('Raposa') }, 'pt-BR'),
    ).toBe('Raposa Atenta')
    expect(
      formatNickname({ adjective: adjective('Atento'), animal: indexOf('Pardal') }, 'pt-BR'),
    ).toBe('Pardal Atento')
    expect(
      formatNickname({ adjective: adjective('Sereno'), animal: indexOf('Capivara') }, 'pt-BR'),
    ).toBe('Capivara Serena')
  })

  it('em inglês o adjetivo vem antes', () => {
    expect(
      formatNickname({ adjective: adjective('Atento'), animal: indexOf('Raposa') }, 'en'),
    ).toBe('Watchful Fox')
  })

  it('tem apelidos suficientes para 12 assentos sem repetição frequente', () => {
    expect(nicknameCount).toBeGreaterThanOrEqual(1000)
  })

  it('todos os apelidos são distintos em cada idioma', () => {
    for (const locale of ['pt-BR', 'en'] as const) {
      const all = new Set<string>()
      for (let a = 0; a < nicknameLists.adjectives.length; a++) {
        for (let b = 0; b < nicknameLists.animals.length; b++) {
          all.add(formatNickname({ adjective: a, animal: b }, locale))
        }
      }
      expect(all.size).toBe(nicknameCount)
    }
  })

  it('recusa índices fora das listas', () => {
    expect(() => formatNickname({ adjective: -1, animal: 0 }, 'en')).toThrow(RangeError)
    expect(() => formatNickname({ adjective: 0, animal: 999 }, 'en')).toThrow(RangeError)
  })

  it('o schema recusa texto livre e repetição', () => {
    const lists = JSON.parse(JSON.stringify(nicknameLists)) as typeof nicknameLists
    const first = lists.animals[0]
    if (first === undefined) throw new Error('lista vazia')
    expect(() =>
      parseData(
        nicknamesSchema,
        { ...lists, animals: [{ ...first, pt: '<b>x</b>' }, ...lists.animals] },
        't',
      ),
    ).toThrow()
    expect(() =>
      parseData(nicknamesSchema, { ...lists, animals: [first, ...lists.animals] }, 't'),
    ).toThrow(/repetido/)
  })
})

describe('pickNickname', () => {
  it('sugere apelidos de até 10 caracteres nos dois idiomas', () => {
    let state = 7
    const draw = (max: number) => {
      state = (state * 1103515245 + 12345) % 2147483648
      return state % max
    }
    for (let i = 0; i < 200; i++) {
      for (const locale of ['pt-BR', 'en'] as const) {
        const name = pickNickname(draw, locale, 10)
        expect(name.length).toBeLessThanOrEqual(10)
        expect(cleanPlayerName(name)).toBe(name)
      }
    }
  })

  it('há bastante variedade de apelidos curtos', () => {
    let count = 0
    for (let a = 0; a < nicknameLists.adjectives.length; a++) {
      for (let b = 0; b < nicknameLists.animals.length; b++) {
        if (formatNickname({ adjective: a, animal: b }, 'pt-BR').length <= 10) count++
      }
    }
    expect(count).toBeGreaterThanOrEqual(100)
  })
})

describe('cleanPlayerName (regras, seção 13)', () => {
  it.each(['Ana', 'Raposa', 'João 2', 'Élisa', 'ABCDEFGHIJ'])('aceita "%s"', (name) => {
    expect(cleanPlayerName(name)).toBe(name)
  })

  it('tira espaços extras', () => {
    expect(cleanPlayerName('  Ana   Bia ')).toBe('Ana Bia')
  })

  it.each(['', '   ', 'ABCDEFGHIJK', '<b>', 'Ana!', 'Beija-flor', 'a@b', '😀'])(
    'recusa "%s"',
    (name) => {
      expect(cleanPlayerName(name)).toBeNull()
    },
  )
})
