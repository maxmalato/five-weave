import { totalPatches, validFormation } from '@five-weave/engine'
import { describe, expect, it } from 'vitest'
import { parseData, rules, rulesSchema } from '../src/index.ts'

describe('data/rules.json (valores iniciais das regras)', () => {
  it('104 retalhos: 48 estampas × 2, 4 Agulhas e 4 Tesouras', () => {
    expect(rules.patchCounts).toEqual({ stampCopies: 2, needles: 4, scissors: 4 })
    expect(totalPatches(rules.patchCounts)).toBe(104)
  })

  it('tamanhos de mão da tabela das regras (seção 4)', () => {
    expect(rules.handSizeByPlayers).toEqual({
      '2': 7,
      '3': 6,
      '4': 6,
      '6': 5,
      '8': 4,
      '9': 4,
      '10': 3,
      '12': 3,
    })
  })

  it('formações da tabela das regras (seção 4)', () => {
    const two = [2, 4, 6, 8, 10, 12]
    const three = [3, 6, 9, 12]
    for (let players = 1; players <= 13; players++) {
      expect(validFormation(rules, players, 2)).toBe(two.includes(players))
      expect(validFormation(rules, players, 3)).toBe(three.includes(players))
    }
    for (const f of rules.formations) expect(f.seamsToWin).toBe(f.teams === 2 ? 2 : 1)
  })

  it('ordem das linhas: Ameixa, Marfim, Grafite', () => {
    expect(rules.teamOrder).toEqual(['plum', 'ivory', 'graphite'])
  })
})

describe('rulesSchema', () => {
  const bad = (change: (copy: Record<string, unknown>) => void) => {
    const copy = JSON.parse(JSON.stringify(rules)) as Record<string, unknown>
    change(copy)
    return () => parseData(rulesSchema, copy, 'teste')
  }

  it('recusa campo desconhecido', () => {
    expect(bad((c) => (c['specials'] = {}))).toThrow(/Dados inválidos/)
  })

  it('recusa formação sem tamanho de mão', () => {
    expect(bad((c) => (c['handSizeByPlayers'] = { '2': 7 }))).toThrow(/tamanho da mão/)
  })

  it('recusa linhas de tamanhos diferentes', () => {
    expect(bad((c) => (c['formations'] = [{ players: 4, teams: 3, seamsToWin: 1 }]))).toThrow(
      /tamanhos diferentes/,
    )
  })

  it('recusa retalhos insuficientes para as mãos', () => {
    expect(bad((c) => (c['patchCounts'] = { stampCopies: 0, needles: 4, scissors: 4 }))).toThrow(
      /Dados inválidos/,
    )
  })

  it('recusa linha repetida', () => {
    expect(bad((c) => (c['teamOrder'] = ['plum', 'plum', 'ivory']))).toThrow(/repetidas/)
  })
})
