import fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import {
  CELL_COUNT,
  DIRECTIONS,
  SEAM_LENGTH,
  allPatchIds,
  colOf,
  isTassel,
  lockedCells,
  membersOf,
  rowOf,
  transition,
  type Action,
  type GameState,
  type Seam,
} from '../src/index.ts'
import { RUG, RULES } from './fixtures.ts'
import { deepFreeze, legalActions, randomPlayout, teamSizes } from './playout.ts'

const formation = teamSizes
const seed = fc.integer()
const RUNS = { numRuns: 30 }

const sorted = (ids: readonly number[]) => [...ids].sort((a, b) => a - b)
const allPatchesOf = (s: GameState) => [...s.bag, ...s.basket, ...Object.values(s.hands).flat()]

/** A costura é uma reta de 5 casas contínuas, em ordem, numa das 4 direções. */
function isStraight(seam: Seam): boolean {
  if (seam.cells.length !== SEAM_LENGTH) return false
  const [first = -1, second = -1] = seam.cells
  return DIRECTIONS.some(([dr, dc]) => {
    if (rowOf(second) - rowOf(first) !== dr || colOf(second) - colOf(first) !== dc) return false
    return seam.cells.every(
      (cell, k) => rowOf(cell) === rowOf(first) + k * dr && colOf(cell) === colOf(first) + k * dc,
    )
  })
}

const shared = (a: Seam, b: Seam) => a.cells.filter((cell) => b.cells.includes(cell)).length

describe('propriedades do motor (fast-check)', () => {
  it('conservação: saco + cesto + mãos são sempre todos os retalhos, sem repetição', () => {
    fc.assert(
      fc.property(formation, seed, seed, (f, s, p) => {
        const all = sorted(allPatchIds(RULES.patchCounts))
        const playout = randomPlayout(f, s, p, 150)
        expect(sorted(allPatchesOf(playout.start))).toEqual(all)
        for (const step of playout.steps) expect(sorted(allPatchesOf(step.after))).toEqual(all)
      }),
      RUNS,
    )
  })

  it('botões no tapete = botões postos − botões cortados', () => {
    fc.assert(
      fc.property(formation, seed, seed, (f, s, p) => {
        let placed = 0
        let cut = 0
        for (const step of randomPlayout(f, s, p, 150).steps) {
          placed += step.events.filter((e) => e.type === 'button-placed').length
          cut += step.events.filter((e) => e.type === 'button-cut').length
          expect(step.after.buttons.filter((b) => b !== null)).toHaveLength(placed - cut)
          expect(step.after.buttons.every((b, cell) => b === null || !isTassel(RUG, cell))).toBe(
            true,
          )
        }
      }),
      RUNS,
    )
  })

  it('costuras: nunca diminuem, 5 casas em reta, no máximo 1 casa em comum na mesma linha', () => {
    fc.assert(
      fc.property(formation, seed, seed, (f, s, p) => {
        for (const step of randomPlayout(f, s, p, 200).steps) {
          const { before, after } = step
          expect(after.seams.slice(0, before.seams.length)).toEqual(before.seams)
          for (const seam of after.seams) {
            expect(isStraight(seam)).toBe(true)
            for (const cell of seam.cells) {
              expect(after.buttons[cell] === seam.team || isTassel(RUG, cell)).toBe(true)
            }
          }
          after.seams.forEach((a, i) => {
            after.seams.slice(i + 1).forEach((b) => {
              if (a.team === b.team) expect(shared(a, b)).toBeLessThanOrEqual(1)
            })
          })
        }
      }),
      RUNS,
    )
  })

  it('botão travado nunca é removido', () => {
    fc.assert(
      fc.property(formation, seed, seed, (f, s, p) => {
        for (const step of randomPlayout(f, s, p, 200).steps) {
          for (const cell of lockedCells(RUG, step.before.seams)) {
            expect(step.after.buttons[cell]).toBe(step.before.buttons[cell])
          }
        }
      }),
      RUNS,
    )
  })

  it('transition nunca muta a entrada', () => {
    fc.assert(
      fc.property(formation, seed, seed, (f, s, p) => {
        for (const step of randomPlayout(f, s, p, 60).steps) {
          const frozen = deepFreeze(JSON.parse(JSON.stringify(step.before)) as GameState)
          const copy = JSON.stringify(frozen)
          const result = transition(frozen, step.action, { seat: step.seat })
          expect(result.ok).toBe(true)
          expect(JSON.stringify(frozen)).toBe(copy)
        }
      }),
      { numRuns: 15 },
    )
  })

  it('replay: mesma semente e mesmas ações geram o mesmo resultado', () => {
    fc.assert(
      fc.property(formation, seed, seed, (f, s, p) => {
        const first = randomPlayout(f, s, p, 150)
        const again = randomPlayout(f, s, p, 150)
        expect(again.steps.map((x) => x.action)).toEqual(first.steps.map((x) => x.action))
        let state = first.start
        for (const step of first.steps) {
          const result = transition(state, step.action, { seat: state.current })
          if (!result.ok) throw new Error(result.reason)
          expect(result.events).toEqual(step.events)
          state = result.state
        }
        expect(JSON.stringify(state)).toBe(JSON.stringify(first.steps.at(-1)?.after ?? first.start))
      }),
      RUNS,
    )
  })

  it('o retalho trocado ou jogado nunca é comprado na mesma ação', () => {
    fc.assert(
      fc.property(formation, seed, seed, (f, s, p) => {
        for (const { action, seat, after } of randomPlayout(f, s, p, 150).steps) {
          expect(after.hands[seat]).not.toContain(action.patchId)
          expect(after.basket.at(-1)).toBe(action.patchId)
        }
      }),
      RUNS,
    )
  })

  it('a vez sempre tem ação legal (ou a partida acabou) e só quem é da vez age', () => {
    fc.assert(
      fc.property(formation, seed, seed, (f, s, p) => {
        for (const { after } of randomPlayout(f, s, p, 150).steps) {
          if (after.status === 'finished') continue
          const actions = legalActions(after, after.current)
          expect(actions.length).toBeGreaterThan(0)
          const other = after.config.seats.find((x) => x.id !== after.current)?.id ?? ''
          const first = actions[0]
          if (first === undefined) throw new Error('sem ação')
          expect(transition(after, first, { seat: other })).toEqual({
            ok: false,
            reason: 'not-your-turn',
          })
        }
      }),
      RUNS,
    )
  })

  it('vez por linha: Ameixa → Marfim → Grafite, com revezamento dentro de cada linha', () => {
    fc.assert(
      fc.property(formation, seed, seed, (f, s, p) => {
        const playout = randomPlayout(f, s, p, 150)
        const { config, teams } = playout.start
        const teamOf = (seat: string) => config.seats.find((x) => x.id === seat)?.team
        const turns = [
          playout.start.current,
          ...playout.steps.flatMap((step) =>
            step.events.flatMap((e) => (e.type === 'turn-passed' ? [e.next] : [])),
          ),
        ]
        turns.forEach((seat, i) => {
          const team = teamOf(seat)
          if (i === 0 || team === undefined) return
          const previous = teamOf(turns[i - 1] ?? '')
          const expected = teams[(teams.indexOf(previous ?? 'plum') + 1) % teams.length]
          expect(team).toBe(expected)
        })
        for (const team of teams) {
          const members = membersOf(config.seats, team).map((x) => x.id)
          const own = turns.filter((seat) => teamOf(seat) === team)
          own.forEach((seat, k) => {
            expect(seat).toBe(members[k % members.length])
          })
        }
      }),
      RUNS,
    )
  })

  it('legal de SeatView é igual à enumeração por força bruta', () => {
    const key = (a: Action) => JSON.stringify(a)
    fc.assert(
      fc.property(formation, seed, seed, (f, s, p) => {
        const playout = randomPlayout(f, s, p, 80)
        const states = [playout.start, ...playout.steps.map((x) => x.after)].filter(
          (st, i) => i % 9 === 0 && st.status === 'playing',
        )
        for (const state of states) {
          const seat = state.current
          const brute: string[] = []
          for (const patchId of state.hands[seat] ?? []) {
            const candidates: Action[] = [{ type: 'swap', patchId }]
            for (let cell = 0; cell < CELL_COUNT; cell++) {
              candidates.push(
                { type: 'play-stamp', patchId, cell },
                { type: 'play-needle', patchId, cell },
                { type: 'cut', patchId, cell },
              )
            }
            for (const action of candidates) {
              if (transition(state, action, { seat }).ok) brute.push(key(action))
            }
          }
          expect(legalActions(state, seat).map(key).sort()).toEqual(brute.sort())
        }
      }),
      { numRuns: 10 },
    )
  })
})
