import { botMove, type BotPolicy } from '@five-weave/bots'
import type { BotData } from '@five-weave/content'
import {
  createRng,
  longestRun,
  newGame,
  patchKind,
  transition,
  viewFor,
  type RugLayout,
  type RulesData,
  type Seat,
  type TeamId,
} from '@five-weave/engine'

export type Sizes = readonly [number, number, number]

/** Quem joga: todas as linhas com a mesma política, ou uma linha "herói" contra as outras. */
export type Lineup =
  | { readonly kind: 'all'; readonly policy: BotPolicy }
  | { readonly kind: 'hero'; readonly hero: BotPolicy; readonly rest: BotPolicy }

export interface Scenario {
  readonly id: string
  readonly sizes: Sizes
  readonly lineup: Lineup
}

export interface SimData {
  readonly rules: RulesData
  readonly rug: RugLayout
  readonly bots: BotData
}

/** Fase da partida pela quantidade de botões no tapete. */
export type Phase = 'early' | 'mid' | 'late'
export const phaseOf = (buttons: number): Phase =>
  buttons < 20 ? 'early' : buttons < 50 ? 'mid' : 'late'

export interface GameRecord {
  readonly seed: number
  readonly firstTeam: TeamId
  /** Linha herói (cenários "um contra os outros"), que gira a cada partida. */
  readonly heroTeam: TeamId | null
  readonly winner: TeamId | 'draw' | 'unfinished'
  /** Jogadas (botão posto ou cortado). */
  readonly plays: number
  readonly needles: number
  readonly cuts: number
  readonly swaps: number
  readonly skips: number
  /** Turnos começados com pelo menos 1 retalho sem casa, e turnos, por fase. */
  readonly deadTurns: Readonly<Record<Phase, number>>
  readonly turns: Readonly<Record<Phase, number>>
  /** Quadrante (0 = topo-esquerda, 1 = topo-direita, 2 = baixo-esquerda, 3 = baixo-direita) da costura. */
  readonly seamQuadrants: readonly number[]
  /** Botões no tapete no fim. */
  readonly finalButtons: number
  /**
   * Nos empates: a linha que venceria pelo desempate "maior fila" (proposta, regras, seção 11),
   * ou `null` se duas linhas empatarem também na maior fila.
   */
  readonly longestRunWinner: TeamId | null
}

const TEAMS: readonly TeamId[] = ['plum', 'ivory', 'graphite']
const MAX_ACTIONS = 3000

/** Assentos na ordem natural da vez ([2, 2, 1] → s1 Ameixa, s2 Marfim, s3 Grafite, s4…). */
export function seatsFor(sizes: Sizes): Seat[] {
  const seats: Seat[] = []
  for (let round = 0; round < Math.max(...sizes); round++) {
    TEAMS.forEach((team, t) => {
      if (round < (sizes[t] ?? 0)) {
        const id = `s${String(seats.length + 1)}`
        seats.push({ id, team, kind: 'bot', nickname: id })
      }
    })
  }
  return seats
}

const quadrantOf = (cell: number): number =>
  (Math.floor(cell / 10) < 5 ? 0 : 2) + (cell % 10 < 5 ? 0 : 1)

/** Joga uma partida inteira só com bots. A semente define o saco, a linha inicial e os bots. */
export function runGame(
  scenario: Scenario,
  data: SimData,
  seed: number,
  index: number,
): GameRecord {
  const seats = seatsFor(scenario.sizes)
  const created = newGame({ seats, rugId: data.rug.id }, { rules: data.rules, rug: data.rug }, seed)
  if (!created.ok) throw new Error(`newGame recusou: ${created.reason}`)
  let state = created.state
  const heroTeam = scenario.lineup.kind === 'hero' ? (TEAMS[index % 3] ?? 'plum') : null
  const policyOf = (team: TeamId): BotPolicy => {
    const lineup = scenario.lineup
    if (lineup.kind === 'all') return lineup.policy
    return team === heroTeam ? lineup.hero : lineup.rest
  }

  let rng = createRng((seed ^ 0x5bd1e995) >>> 0)
  let plays = 0
  let needles = 0
  let cuts = 0
  let swaps = 0
  let skips = 0
  const deadTurns: Record<Phase, number> = { early: 0, mid: 0, late: 0 }
  const turns: Record<Phase, number> = { early: 0, mid: 0, late: 0 }
  const seamQuadrants: number[] = []
  let lastTurn = -1

  for (let step = 0; state.status === 'playing' && step < MAX_ACTIONS; step++) {
    const seat = state.current
    const view = viewFor(state, seat)
    if (state.turn !== lastTurn) {
      const phase = phaseOf(state.buttons.filter((b) => b !== null).length)
      turns[phase] += 1
      if (view.legal.patches.some((p) => p.dead)) deadTurns[phase] += 1
      lastTurn = state.turn
    }
    const team = seats.find((s) => s.id === seat)?.team ?? 'plum'
    const decision = botMove(view, policyOf(team), { rug: data.rug, data: data.bots, rng })
    rng = decision.rng
    const result = transition(state, decision.action, { seat })
    if (!result.ok) throw new Error(`Ação recusada: ${result.reason}`)
    for (const event of result.events) {
      if (event.type === 'button-placed') {
        plays++
        if (patchKind(event.patchId, state.patchCounts)?.kind === 'needle') needles++
      } else if (event.type === 'button-cut') {
        plays++
        cuts++
      } else if (event.type === 'patch-swapped') swaps++
      else if (event.type === 'turn-skipped') skips++
      else if (event.type === 'seam-formed') seamQuadrants.push(quadrantOf(event.cells[2] ?? 0))
    }
    state = result.state
  }

  const winner =
    state.result === null ? 'unfinished' : state.result.kind === 'draw' ? 'draw' : state.result.team
  let longestRunWinner: TeamId | null = null
  if (winner === 'draw') {
    const runs = TEAMS.map((team) => ({ team, run: longestRun(data.rug, state.buttons, team) }))
    const best = Math.max(...runs.map((r) => r.run))
    const leaders = runs.filter((r) => r.run === best)
    longestRunWinner = leaders.length === 1 ? (leaders[0]?.team ?? null) : null
  }
  return {
    seed,
    firstTeam: state.firstTeam,
    heroTeam,
    winner,
    plays,
    needles,
    cuts,
    swaps,
    skips,
    deadTurns,
    turns,
    seamQuadrants,
    finalButtons: state.buttons.filter((b) => b !== null).length,
    longestRunWinner,
  }
}
