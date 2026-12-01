import fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import {
  viewFor,
  type GameEvent,
  type GameState,
  type SeatView,
  type TableView,
} from '../src/index.ts'
import { RULES } from './fixtures.ts'
import { board, c, start, withState } from './helpers.ts'
import { randomPlayout } from './playout.ts'

const PUBLIC_KEYS = [
  'basket',
  'bagCount',
  'buttons',
  'current',
  'handCounts',
  'locked',
  'longestRun',
  'result',
  'rugId',
  'seamsToWin',
  'seams',
  'seats',
  'status',
  'swapped',
  'turn',
]
const TABLE_KEYS = [...PUBLIC_KEYS, 'viewer'].sort()
const SEAT_KEYS = [...PUBLIC_KEYS, 'viewer', 'me', 'hand', 'legal'].sort()
const SECRET_KEYS = ['bag', 'hands', 'rng', 'seed', 'a', 'b', 'c', 'd']

/** Todos os PatchId que aparecem numa visão (cesto, mão e jogadas). */
function patchIdsIn(view: TableView | SeatView): number[] {
  const ids = [...view.basket]
  if (view.viewer === 'seat') ids.push(...view.hand, ...view.legal.patches.map((p) => p.patchId))
  return ids
}

/** Chaves de qualquer nível do JSON. */
function allKeys(value: unknown, keys = new Set<string>()): Set<string> {
  if (Array.isArray(value)) for (const item of value) allKeys(item, keys)
  else if (typeof value === 'object' && value !== null) {
    for (const [key, inner] of Object.entries(value)) {
      keys.add(key)
      allKeys(inner, keys)
    }
  }
  return keys
}

/** Verifica que nenhuma visão vaza mão alheia, ordem do saco ou estado do PRNG. */
export function assertNoLeak(state: GameState): void {
  const seats = state.config.seats.map((s) => s.id)
  const table = viewFor(state, 'table')
  expect(Object.keys(table).sort()).toEqual(TABLE_KEYS)
  expect(patchIdsIn(table).every((id) => state.basket.includes(id))).toBe(true)

  for (const seat of seats) {
    const view = viewFor(state, seat)
    expect(Object.keys(view).sort()).toEqual(SEAT_KEYS)
    expect(view.me).toBe(seat)
    expect(view.hand).toEqual(state.hands[seat])
    const allowed = new Set([...state.basket, ...(state.hands[seat] ?? [])])
    expect(patchIdsIn(view).every((id) => allowed.has(id))).toBe(true)
  }

  for (const view of [table, ...seats.map((s) => viewFor(state, s))]) {
    const keys = allKeys(JSON.parse(JSON.stringify(view)))
    for (const secret of SECRET_KEYS) expect(keys.has(secret)).toBe(false)
    const json = JSON.stringify(view)
    // A ordem do saco (3+ retalhos) e os números do PRNG nunca aparecem.
    if (state.bag.length >= 3) expect(json).not.toContain(JSON.stringify(state.bag).slice(1, -1))
    for (const n of Object.values(state.rng)) expect(json).not.toContain(String(n))
  }
}

/** Eventos só citam retalhos que já estão à vista (no cesto) e nunca dizem quais foram comprados. */
export function assertPublicEvents(events: readonly GameEvent[], after: GameState): void {
  for (const event of events) {
    if ('patchId' in event) expect(after.basket).toContain(event.patchId)
    if (event.type === 'hand-refilled')
      expect(Object.keys(event).sort()).toEqual(['count', 'seat', 'type'])
  }
}

describe('viewFor', () => {
  it('a mesa não recebe nenhuma mão', () => {
    const state = start(4, 2, 3)
    const table = viewFor(state, 'table')
    expect(table.viewer).toBe('table')
    expect('hand' in table).toBe(false)
    expect('legal' in table).toBe(false)
    expect(table.handCounts).toEqual({ s1: 6, s2: 6, s3: 6, s4: 6 })
    expect(table.bagCount).toBe(80)
  })

  it('cada assento recebe só a própria mão', () => {
    const state = start(4, 2, 3)
    const view = viewFor(state, 's2')
    expect(view.hand).toEqual(state.hands['s2'])
    expect(view.legal.patches.map((p) => p.patchId)).toEqual(state.hands['s2'])
  })

  it('assento desconhecido é erro (sem citar dados escondidos)', () => {
    expect(() => viewFor(start(), 's9')).toThrow('Assento desconhecido.')
  })

  it('locked e longestRun são derivados do estado', () => {
    const seam = { team: 'plum' as const, cells: ['A1', 'B1', 'C1', 'D1', 'E1'].map(c) }
    const state = withState(start(4, 2, 3), {
      buttons: board({ plum: ['B1', 'C1', 'D1', 'E1', 'F1'], ivory: ['C5', 'D5'] }),
      seams: [seam],
    })
    const view = viewFor(state, 'table')
    expect(view.locked).toEqual(['B1', 'C1', 'D1', 'E1'].map(c))
    expect(view.longestRun).toEqual({ plum: 6, ivory: 2 })
  })

  it('a visão é uma cópia: alterá-la não muda o estado', () => {
    const state = start(4, 2, 3)
    const view = viewFor(state, 's1') as unknown as { hand: number[]; buttons: unknown[] }
    view.hand.push(999)
    view.buttons[0] = 'plum'
    expect(state.hands['s1']).not.toContain(999)
    expect(state.buttons[0]).toBeNull()
  })
})

describe('vazamento (spec, seção 11)', () => {
  it('nenhuma visão vaza mão alheia, ordem do saco ou PRNG, em partidas aleatórias', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...RULES.formations),
        fc.integer(),
        fc.integer(),
        (formation, seed, pickSeed) => {
          const playout = randomPlayout(formation, seed, pickSeed, 60)
          assertNoLeak(playout.start)
          for (const step of playout.steps) {
            assertNoLeak(step.after)
            assertPublicEvents(step.events, step.after)
          }
        },
      ),
      { numRuns: 25 },
    )
  })
})
