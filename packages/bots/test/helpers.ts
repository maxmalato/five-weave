import { DEV_RUG_ID, botData, getRug, rules } from '@five-weave/content'
import {
  createRng,
  newGame,
  parseCoord,
  transition,
  viewFor,
  type GameState,
  type RugLayout,
  type Seat,
  type TeamId,
} from '@five-weave/engine'
import { botMove, type BotPolicy } from '../src/index.ts'

const found = getRug(DEV_RUG_ID)
if (found === undefined) throw new Error('tapete de desenvolvimento ausente')
export const RUG: RugLayout = found
export const DATA = botData

export function c(coord: string): number {
  const cell = parseCoord(coord)
  if (cell === null) throw new Error(coord)
  return cell
}

const TEAMS: readonly TeamId[] = ['plum', 'ivory', 'graphite']

/** Assentos fictícios na ordem natural da vez ([2, 2, 1] → s1 Ameixa, s2 Marfim, s3 Grafite…). */
export function makeSeats(sizes: readonly [number, number, number]): Seat[] {
  const seats: Seat[] = []
  for (let round = 0; round < Math.max(...sizes); round++) {
    TEAMS.forEach((team, t) => {
      if (round < (sizes[t] ?? 0)) {
        seats.push({ id: `s${String(seats.length + 1)}`, team, kind: 'bot', nickname: 'Ana' })
      }
    })
  }
  return seats
}

export function start(
  sizes: readonly [number, number, number] = [1, 1, 1],
  seed = 1,
  firstTeam: TeamId = 'plum',
): GameState {
  const result = newGame(
    { seats: makeSeats(sizes), rugId: RUG.id, firstTeam },
    { rules, rug: RUG },
    seed,
  )
  if (!result.ok) throw new Error(result.reason)
  return result.state
}

type Writable<T> = { -readonly [K in keyof T]: T[K] }
export const withState = (state: GameState, changes: Partial<Writable<GameState>>): GameState => ({
  ...state,
  ...changes,
})

export function board(entries: Partial<Record<TeamId, string[]>>): (TeamId | null)[] {
  const buttons = new Array<TeamId | null>(100).fill(null)
  for (const [team, coords] of Object.entries(entries) as [TeamId, string[]][]) {
    for (const coord of coords) buttons[c(coord)] = team
  }
  return buttons
}

/** Joga uma partida só com bots da política dada; devolve o estado final e as ações. */
export function botGame(
  sizes: readonly [number, number, number],
  policy: BotPolicy,
  seed: number,
  maxSteps = 3000,
): { final: GameState; steps: number } {
  let state = start(sizes, seed)
  let rng = createRng(seed + 1000)
  let steps = 0
  while (state.status === 'playing' && steps < maxSteps) {
    const seat = state.current
    const decision = botMove(viewFor(state, seat), policy, { rug: RUG, data: DATA, rng })
    rng = decision.rng
    const result = transition(state, decision.action, { seat })
    if (!result.ok) throw new Error(`Ação do bot recusada: ${result.reason}`)
    state = result.state
    steps++
  }
  return { final: state, steps }
}
