import { maxPlayers, minPlayers, totalPatches, validTeams } from '@five-weave/engine'
import { describe, expect, it } from 'vitest'
import { parseData, rules, rulesSchema } from '../src/index.ts'

describe('data/rules.json (valores iniciais das regras)', () => {
  it('104 retalhos: 48 estampas × 2, 4 Agulhas e 4 Tesouras', () => {
    expect(rules.patchCounts).toEqual({ stampCopies: 2, needles: 4, scissors: 4 })
    expect(totalPatches(rules.patchCounts)).toBe(104)
  })

  it('sempre 3 linhas, de 1 a 4 assentos cada: 3 a 12 jogadores', () => {
    expect(rules.teamOrder).toEqual(['plum', 'ivory', 'graphite'])
    expect(rules.teamSize).toEqual({ min: 1, max: 4 })
    expect(minPlayers(rules)).toBe(3)
    expect(maxPlayers(rules)).toBe(12)
    expect(validTeams(rules, [2, 2, 1])).toBe(true)
    expect(validTeams(rules, [4, 4, 1])).toBe(true)
    expect(validTeams(rules, [5, 1, 1])).toBe(false)
  })

  it('sem bônus de mão por diferença de tamanho entre linhas (valor inicial)', () => {
    expect(rules.handBonusByGap).toEqual({ '0': 0, '1': 0, '2': 0, '3': 0 })
  })

  it('1 costura para vencer', () => {
    expect(rules.seamsToWin).toBe(1)
  })

  it('tamanhos de mão da tabela das regras (seção 4)', () => {
    expect(rules.handSizeByPlayers).toEqual({
      '3': 6,
      '4': 6,
      '5': 5,
      '6': 5,
      '7': 4,
      '8': 4,
      '9': 4,
      '10': 3,
      '11': 3,
      '12': 3,
    })
  })
})

describe('rulesSchema', () => {
  const bad = (change: (copy: Record<string, unknown>) => void) => {
    const copy = JSON.parse(JSON.stringify(rules)) as Record<string, unknown>
    change(copy)
    return () => parseData(rulesSchema, copy, 'teste')
  }

  it('aceita os dados atuais', () => {
    expect(bad(() => undefined)).not.toThrow()
  })

  it('recusa campo desconhecido (inclusive os antigos formations e specials)', () => {
    expect(bad((c) => (c['formations'] = []))).toThrow(/Dados inválidos/)
    expect(bad((c) => (c['specials'] = {}))).toThrow(/Dados inválidos/)
  })

  it('recusa total de assentos sem tamanho de mão', () => {
    expect(bad((c) => (c['handSizeByPlayers'] = { '3': 6 }))).toThrow(/tamanho da mão/)
  })

  it('recusa teamSize com min maior que max', () => {
    expect(bad((c) => (c['teamSize'] = { min: 3, max: 2 }))).toThrow(/min maior que max/)
  })

  it('recusa retalhos insuficientes para as mãos', () => {
    expect(bad((c) => (c['patchCounts'] = { stampCopies: 0, needles: 4, scissors: 4 }))).toThrow(
      /Dados inválidos/,
    )
  })

  it('recusa linha repetida ou fora da lista', () => {
    expect(bad((c) => (c['teamOrder'] = ['plum', 'plum', 'ivory']))).toThrow(/repetidas/)
    expect(bad((c) => (c['teamOrder'] = ['plum', 'ivory']))).toThrow(/Dados inválidos/)
  })

  it('aceita bônus grande para a linha bem menor quando a conta fecha em toda composição', () => {
    expect(bad((c) => (c['handBonusByGap'] = { '3': 8 }))).not.toThrow()
  })

  it('recusa bônus que faz faltar retalho em alguma composição', () => {
    expect(bad((c) => (c['handBonusByGap'] = { '0': 6 }))).toThrow(
      /insuficientes para as linhas 4-4-4/,
    )
  })

  it('recusa seamsToWin zero', () => {
    expect(bad((c) => (c['seamsToWin'] = 0))).toThrow(/Dados inválidos/)
  })
})
