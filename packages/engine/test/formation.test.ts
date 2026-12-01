import { describe, expect, it } from 'vitest'
import {
  botsNeeded,
  handSizeFor,
  maxPlayers,
  minPlayers,
  teamCounts,
  validTeams,
} from '../src/index.ts'
import { RULES } from './fixtures.ts'
import { makeSeats } from './helpers.ts'

describe('linhas (regras, seção 4)', () => {
  it('sempre 3 linhas, de 3 a 12 jogadores', () => {
    expect(minPlayers(RULES)).toBe(3)
    expect(maxPlayers(RULES)).toBe(12)
  })

  it.each([
    [1, 1, 1],
    [2, 2, 1],
    [4, 4, 1],
    [3, 2, 2],
    [4, 4, 4],
    [1, 2, 3],
  ])('%i-%i-%i é válido (linhas de tamanhos diferentes)', (a, b, c) => {
    expect(validTeams(RULES, [a, b, c])).toBe(true)
  })

  it.each([[[0, 1, 1]], [[5, 1, 1]], [[1, 1]], [[1, 1, 1, 1]], [[1.5, 1, 1]]])(
    '%j é inválido',
    (counts) => {
      expect(validTeams(RULES, counts)).toBe(false)
    },
  )

  it('conta os assentos de cada linha na ordem dos dados', () => {
    expect(teamCounts(RULES, makeSeats([2, 2, 1]))).toEqual([2, 2, 1])
    expect(teamCounts(RULES, makeSeats([4, 1, 3]))).toEqual([4, 1, 3])
  })

  it.each([
    [1, 2],
    [2, 1],
    [3, 0],
    [7, 0],
  ])('com %i pessoa(s), faltam %i bot(s) para o mínimo', (humans, bots) => {
    expect(botsNeeded(RULES, humans)).toBe(bots)
  })

  it.each([
    [3, 6],
    [4, 6],
    [5, 5],
    [6, 5],
    [7, 4],
    [8, 4],
    [9, 4],
    [10, 3],
    [11, 3],
    [12, 3],
  ])('mão de %i jogadores tem %i retalhos', (players, size) => {
    expect(handSizeFor(RULES, players)).toBe(size)
  })

  it('não inventa tamanho de mão', () => {
    expect(handSizeFor(RULES, 2)).toBeNull()
    expect(handSizeFor(RULES, 13)).toBeNull()
  })
})
