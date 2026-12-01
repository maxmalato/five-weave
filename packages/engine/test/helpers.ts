import {
  CELL_COUNT,
  newGame,
  parseCoord,
  type CellIndex,
  type GameState,
  type Seat,
  type TeamId,
} from '../src/index.ts'
import { RUG, RULES } from './fixtures.ts'

/** "C4" → índice (lança erro se a coordenada for inválida). */
export function c(coord: string): CellIndex {
  const cell = parseCoord(coord)
  if (cell === null) throw new Error(`Coordenada inválida: ${coord}`)
  return cell
}

/** Tapete com botões nas coordenadas dadas. */
export function board(entries: Partial<Record<TeamId, string[]>>): (TeamId | null)[] {
  const buttons = new Array<TeamId | null>(CELL_COUNT).fill(null)
  for (const [team, coords] of Object.entries(entries) as [TeamId, string[]][]) {
    for (const coord of coords) buttons[c(coord)] = team
  }
  return buttons
}

const NAMES = ['Ana', 'Bruno', 'Carla', 'Diego', 'Elisa', 'Fábio']
const TEAMS: readonly TeamId[] = ['plum', 'ivory', 'graphite']

/** Tamanhos das 3 linhas (Ameixa, Marfim, Grafite). */
export type Sizes = readonly [number, number, number]

/**
 * Assentos fictícios. Os ids seguem a ordem natural da vez: com [2, 2, 1] →
 * s1 Ameixa, s2 Marfim, s3 Grafite, s4 Ameixa, s5 Marfim.
 */
export function makeSeats(sizes: Sizes): Seat[] {
  const seats: Seat[] = []
  for (let round = 0; round < Math.max(...sizes); round++) {
    TEAMS.forEach((team, t) => {
      if (round < (sizes[t] ?? 0)) {
        const n = seats.length
        seats.push({
          id: `s${String(n + 1)}`,
          team,
          kind: n === 0 ? 'human' : 'bot',
          nickname: NAMES[n % NAMES.length] ?? 'Ana',
        })
      }
    })
  }
  return seats
}

/** Partida nova com o tapete e as regras de teste. */
export function start(sizes: Sizes = [1, 1, 1], seed = 1, firstTeam?: TeamId): GameState {
  const config = {
    seats: makeSeats(sizes),
    rugId: RUG.id,
    ...(firstTeam === undefined ? {} : { firstTeam }),
  }
  const result = newGame(config, { rules: RULES, rug: RUG }, seed)
  if (!result.ok) throw new Error(`newGame falhou: ${result.reason}`)
  return result.state
}

type Writable<T> = { -readonly [K in keyof T]: T[K] }

/** Cópia do estado com campos trocados (para montar cenários). */
export const withState = (state: GameState, changes: Partial<Writable<GameState>>): GameState => ({
  ...state,
  ...changes,
})

/** PatchId da 1ª cópia da estampa (com 2 cópias por estampa). */
export const stampPatch = (stamp: number, copy = 0): number => stamp * 2 + copy
export const NEEDLE = 96
export const SCISSORS = 100
