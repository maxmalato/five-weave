import fc from 'fast-check'
import {
  createRng,
  legalMoves,
  nextInt,
  newGame,
  patchKind,
  transition,
  type Action,
  type GameEvent,
  type GameState,
  type SeatId,
} from '../src/index.ts'
import { RUG, RULES } from './fixtures.ts'
import { makeSeats, type Sizes } from './helpers.ts'

/** Tamanhos aleatórios das 3 linhas (1 a 4 cada). */
export const teamSizes = fc.tuple(
  fc.integer({ min: 1, max: 4 }),
  fc.integer({ min: 1, max: 4 }),
  fc.integer({ min: 1, max: 4 }),
)

/** Todas as ações que `legalMoves` oferece ao assento (troca e jogadas). */
export function legalActions(state: GameState, seat: SeatId): Action[] {
  const legal = legalMoves(state, seat)
  const actions: Action[] = []
  for (const patch of legal.patches) {
    if (legal.canSwap && patch.dead) actions.push({ type: 'swap', patchId: patch.patchId })
    const kind = patchKind(patch.patchId, state.patchCounts)
    for (const cell of patch.cells) {
      if (kind?.kind === 'stamp') actions.push({ type: 'play-stamp', patchId: patch.patchId, cell })
      if (kind?.kind === 'needle')
        actions.push({ type: 'play-needle', patchId: patch.patchId, cell })
      if (kind?.kind === 'scissors') actions.push({ type: 'cut', patchId: patch.patchId, cell })
    }
  }
  return actions
}

export interface Step {
  readonly before: GameState
  readonly action: Action
  readonly seat: SeatId
  readonly after: GameState
  readonly events: readonly GameEvent[]
}

export interface Playout {
  readonly start: GameState
  readonly startEvents: readonly GameEvent[]
  readonly steps: Step[]
}

/**
 * Partida com ações aleatórias (escolhidas com o PRNG do motor, para ser reprodutível).
 * Para no fim da partida ou depois de `maxSteps` ações.
 */
export function randomPlayout(
  sizes: Sizes,
  seed: number,
  pickSeed: number,
  maxSteps: number,
): Playout {
  const config = { seats: makeSeats(sizes), rugId: RUG.id }
  const created = newGame(config, { rules: RULES, rug: RUG }, seed)
  if (!created.ok) throw new Error(created.reason)
  let state = created.state
  let rng = createRng(pickSeed)
  const steps: Step[] = []
  while (state.status === 'playing' && steps.length < maxSteps) {
    const seat = state.current
    const actions = legalActions(state, seat)
    if (actions.length === 0) throw new Error('Assento da vez sem ação legal e sem pulo.')
    const drawn = nextInt(rng, actions.length)
    rng = drawn.rng
    const action = actions[drawn.value]
    if (action === undefined) throw new Error('índice inválido')
    const result = transition(state, action, { seat })
    if (!result.ok) throw new Error(`Ação legal recusada: ${result.reason}`)
    steps.push({ before: state, action, seat, after: result.state, events: result.events })
    state = result.state
  }
  return { start: created.state, startEvents: created.events, steps }
}

/** Congela o objeto inteiro (mutação em modo estrito lança erro). */
export function deepFreeze<T>(value: T): T {
  if (typeof value === 'object' && value !== null && !Object.isFrozen(value)) {
    Object.freeze(value)
    for (const key of Object.keys(value)) deepFreeze((value as Record<string, unknown>)[key])
  }
  return value
}
