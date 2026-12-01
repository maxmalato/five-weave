import { describe, expect, it } from 'vitest'
import {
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
