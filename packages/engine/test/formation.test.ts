import { describe, expect, it } from 'vitest'
import {
  completeWithBots,
  formationsFor,
  handSizeFor,
  seamsToWinFor,
  teamsFor,
  validFormation,
} from '../src/index.ts'
import { RULES } from './fixtures.ts'

describe('formações (regras, seção 4)', () => {
  it.each([2, 4, 6, 8, 10, 12])('%i assentos em 2 linhas é válido', (players) => {
    expect(validFormation(RULES, players, 2)).toBe(true)
  })

  it.each([3, 6, 9, 12])('%i assentos em 3 linhas é válido', (players) => {
    expect(validFormation(RULES, players, 3)).toBe(true)
  })

  it.each([
    [1, 2],
    [3, 2],
    [5, 2],
    [7, 2],
    [2, 3],
    [4, 3],
    [8, 3],
    [11, 2],
    [13, 2],
  ])('%i assentos em %i linhas é inválido', (players, teams) => {
    expect(validFormation(RULES, players, teams)).toBe(false)
  })

  it('6 e 12 assentos têm duas formações', () => {
    expect(formationsFor(RULES, 6).map((f) => f.teams)).toEqual([2, 3])
    expect(formationsFor(RULES, 12).map((f) => f.teams)).toEqual([2, 3])
    expect(formationsFor(RULES, 8).map((f) => f.teams)).toEqual([2])
  })

  it.each([
    [1, 2],
    [2, 2],
    [5, 6],
    [7, 8],
    [11, 12],
    [12, 12],
  ])('completa %i pessoas com bots até %i assentos', (players, seats) => {
    expect(completeWithBots(RULES, players)).toBe(seats)
  })

  it('não completa acima de 12', () => {
    expect(completeWithBots(RULES, 13)).toBeNull()
  })

  it.each([
    [2, 7],
    [3, 6],
    [4, 6],
    [6, 5],
    [8, 4],
    [9, 4],
    [10, 3],
    [12, 3],
  ])('mão de %i assentos tem %i retalhos', (players, size) => {
    expect(handSizeFor(RULES, players)).toBe(size)
  })

  it('não inventa tamanho de mão', () => {
    expect(handSizeFor(RULES, 5)).toBeNull()
  })

  it('costuras para vencer: 2 com 2 linhas, 1 com 3 linhas', () => {
    expect(seamsToWinFor(RULES, 2)).toBe(2)
    expect(seamsToWinFor(RULES, 3)).toBe(1)
    expect(seamsToWinFor(RULES, 4)).toBeNull()
  })

  it('com 2 linhas usa Ameixa e Marfim; com 3, as três', () => {
    expect(teamsFor(RULES, 2)).toEqual(['plum', 'ivory'])
    expect(teamsFor(RULES, 3)).toEqual(['plum', 'ivory', 'graphite'])
  })
})
