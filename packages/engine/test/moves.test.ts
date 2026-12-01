import { describe, expect, it } from 'vitest'
import {
  CELL_COUNT,
  cellsOfStamp,
  cutTargets,
  freeCells,
  isDead,
  isStuck,
  legalMoves,
  playableCells,
  type TeamId,
} from '../src/index.ts'
import { RUG } from './fixtures.ts'
import { NEEDLE, SCISSORS, board, c, stampPatch, start, withState } from './helpers.ts'

const base = start([2, 1, 1], 1, 'plum') // s1 e s4: Ameixa; s2: Marfim; s3: Grafite
const [a, b] = cellsOfStamp(RUG, 0) as [number, number]

describe('playableCells e isDead', () => {
  it('estampa: as 2 casas quando livres', () => {
    expect(playableCells(base, 's1', stampPatch(0))).toEqual([a, b])
    expect(playableCells(base, 's1', stampPatch(0, 1))).toEqual([a, b])
  })

  it('estampa: só a casa livre quando a outra tem botão', () => {
    const buttons = [...base.buttons]
    buttons[a] = 'ivory'
    expect(playableCells(withState(base, { buttons }), 's1', stampPatch(0))).toEqual([b])
  })

  it('estampa: sem casa quando as 2 têm botão', () => {
    const buttons = [...base.buttons]
    buttons[a] = 'ivory'
    buttons[b] = 'plum'
    const state = withState(base, { buttons })
    expect(playableCells(state, 's1', stampPatch(0))).toEqual([])
    expect(isDead(state, 's1', stampPatch(0))).toBe(true)
  })

  it('Agulha: qualquer casa livre, nunca Borla', () => {
    const cells = playableCells(base, 's1', NEEDLE)
    expect(cells).toHaveLength(96)
    expect(cells).not.toContain(c('A1'))
    expect(cells).not.toContain(c('J10'))
  })

  it('Agulha: sem casa com o tapete cheio', () => {
    const full = new Array<TeamId | null>(CELL_COUNT).fill('ivory')
    const state = withState(base, { buttons: full })
    expect(freeCells(state)).toEqual([])
    expect(isDead(state, 's1', NEEDLE)).toBe(true)
  })

  it('Tesoura: só botões de outra linha, fora de costura', () => {
    const buttons = board({ plum: ['C3'], ivory: ['D3', 'E3'] })
    const seam = { team: 'ivory' as const, cells: ['D3', 'D4', 'D5', 'D6', 'D7'].map(c) }
    const state = withState(base, { buttons, seams: [seam] })
    expect(cutTargets(state, 'plum')).toEqual([c('E3')])
    expect(playableCells(state, 's1', SCISSORS)).toEqual([c('E3')])
    expect(playableCells(state, 's2', SCISSORS)).toEqual([c('C3')])
  })

  it('Tesoura: sem casa quando não há botão cortável', () => {
    expect(isDead(base, 's1', SCISSORS)).toBe(true)
  })

  it('retalho desconhecido não tem casa', () => {
    expect(playableCells(base, 's1', 999)).toEqual([])
  })
})

describe('legalMoves e isStuck', () => {
  it('sem retalho sem casa, não pode trocar', () => {
    const state = withState(base, { hands: { ...base.hands, s1: [stampPatch(0), NEEDLE] } })
    expect(legalMoves(state, 's1').canSwap).toBe(false)
    expect(isStuck(state, 's1')).toBe(false)
  })

  it('com retalho sem casa, pode trocar na sua vez (uma vez)', () => {
    const state = withState(base, { hands: { ...base.hands, s1: [SCISSORS, NEEDLE] } })
    const legal = legalMoves(state, 's1')
    expect(legal.canSwap).toBe(true)
    expect(legal.patches).toEqual([
      { patchId: SCISSORS, cells: [], dead: true },
      { patchId: NEEDLE, cells: playableCells(state, 's1', NEEDLE), dead: false },
    ])
    expect(legalMoves(withState(state, { swapped: true }), 's1').canSwap).toBe(false)
    expect(legalMoves(state, 's2').canSwap).toBe(false)
  })

  it('não pode trocar sem retalho para comprar', () => {
    const state = withState(base, {
      hands: { ...base.hands, s1: [SCISSORS] },
      bag: [],
      basket: [],
    })
    expect(legalMoves(state, 's1').canSwap).toBe(false)
  })

  it('preso: tudo sem casa e (já trocou, ou nada a comprar, ou mão vazia)', () => {
    const dead = withState(base, { hands: { ...base.hands, s1: [SCISSORS] } })
    expect(isStuck(dead, 's1')).toBe(false) // ainda pode trocar
    expect(isStuck(withState(dead, { swapped: true }), 's1')).toBe(true)
    expect(isStuck(withState(dead, { bag: [], basket: [] }), 's1')).toBe(true)
    expect(isStuck(withState(base, { hands: { ...base.hands, s1: [] } }), 's1')).toBe(true)
  })
})
