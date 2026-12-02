import { describe, expect, it } from 'vitest'
import {
  formatNickname,
  isNameAllowed,
  nicknameLists,
  parsePlayerName,
  type Locale,
} from '../src/index.ts'

describe('filtro de nomes impróprios', () => {
  it('nenhum apelido sugerido é bloqueado, nos dois idiomas', () => {
    const blocked: string[] = []
    for (const locale of ['pt-BR', 'en'] as Locale[]) {
      for (let adjective = 0; adjective < nicknameLists.adjectives.length; adjective++) {
        for (let animal = 0; animal < nicknameLists.animals.length; animal++) {
          const name = formatNickname({ adjective, animal }, locale)
          if (!isNameAllowed(name)) blocked.push(name)
        }
      }
    }
    expect(blocked).toEqual([])
  })

  it.each([
    'Ana',
    'Bruno',
    'Carla',
    'Diego',
    'Elisa',
    'Fábio',
    'Assis',
    'Computa',
    'Picapau',
    'Sexta 13',
  ])('aceita o nome inocente %s', (name) => {
    expect(isNameAllowed(name)).toBe(true)
  })

  it.each([
    'merda',
    'MERDA',
    'm3rd4',
    'Puta',
    'puuuta 2',
    'Fuck you',
    'bitch',
    'shiiit',
    'caralho',
  ])('bloqueia %s (maiúsculas, algarismos e letras repetidas)', (name) => {
    expect(isNameAllowed(name)).toBe(false)
  })

  it('parsePlayerName junta o formato e o filtro', () => {
    expect(parsePlayerName('  Lua   Azul ')).toBe('Lua Azul')
    expect(parsePlayerName('Beija-flor')).toBeNull()
    expect(parsePlayerName('Muito comprido')).toBeNull()
    expect(parsePlayerName('merda')).toBeNull()
  })
})
