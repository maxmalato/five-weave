import type { TeamId } from '@five-weave/engine'
import type { GameRecord, Phase, Scenario } from './run-game.ts'

const TEAMS: readonly TeamId[] = ['plum', 'ivory', 'graphite']
const PHASES: readonly Phase[] = ['early', 'mid', 'late']

export interface Summary {
  readonly scenario: Scenario
  readonly games: number
  /** Vitórias de cada linha / partidas. */
  readonly winRate: Readonly<Record<TeamId, number>>
  readonly drawRate: number
  readonly unfinishedRate: number
  /** Vitórias da linha que começou / partidas. */
  readonly firstTeamWinRate: number
  /** Vitórias da linha herói / partidas (cenários "um contra os outros"). */
  readonly heroWinRate: number | null
  readonly plays: { readonly median: number; readonly p10: number; readonly p90: number }
  readonly needlesPerGame: number
  readonly cutsPerGame: number
  readonly swapsPerGame: number
  readonly skipsPerGame: number
  /** Fração dos turnos começados com retalho sem casa, por fase. */
  readonly deadTurnRate: Readonly<Record<Phase, number>>
  /** Fração das costuras em cada quadrante. */
  readonly quadrantShare: readonly number[]
  /** Botões no tapete no fim das partidas empatadas (mediana). */
  readonly drawFinalButtonsMedian: number | null
  /** Partidas que continuariam empatadas mesmo com o desempate pela maior fila. */
  readonly drawRateAfterLongestRun: number
}

function quantile(sorted: readonly number[], q: number): number {
  if (sorted.length === 0) return 0
  return sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))] ?? 0
}

const round = (value: number, digits = 4): number => Number(value.toFixed(digits))

export function summarize(scenario: Scenario, records: readonly GameRecord[]): Summary {
  const n = records.length
  const count = (predicate: (r: GameRecord) => boolean) => records.filter(predicate).length
  const plays = records.map((r) => r.plays).sort((a, b) => a - b)
  const quadrants = [0, 0, 0, 0]
  for (const r of records) for (const q of r.seamQuadrants) quadrants[q] = (quadrants[q] ?? 0) + 1
  const seams = quadrants.reduce((a, b) => a + b, 0)
  const sum = (pick: (r: GameRecord) => number) => records.reduce((s, r) => s + pick(r), 0)
  const deadTurnRate = Object.fromEntries(
    PHASES.map((phase) => {
      const turns = sum((r) => r.turns[phase])
      return [phase, turns === 0 ? 0 : round(sum((r) => r.deadTurns[phase]) / turns)]
    }),
  ) as Record<Phase, number>
  const drawButtons = records
    .filter((r) => r.winner === 'draw')
    .map((r) => r.finalButtons)
    .sort((a, b) => a - b)
  return {
    scenario,
    games: n,
    winRate: Object.fromEntries(
      TEAMS.map((team) => [team, round(count((r) => r.winner === team) / n)]),
    ) as Record<TeamId, number>,
    drawRate: round(count((r) => r.winner === 'draw') / n),
    unfinishedRate: round(count((r) => r.winner === 'unfinished') / n),
    firstTeamWinRate: round(count((r) => r.winner === r.firstTeam) / n),
    heroWinRate:
      scenario.lineup.kind === 'hero' ? round(count((r) => r.winner === r.heroTeam) / n) : null,
    plays: { median: quantile(plays, 0.5), p10: quantile(plays, 0.1), p90: quantile(plays, 0.9) },
    needlesPerGame: round(sum((r) => r.needles) / n, 3),
    cutsPerGame: round(sum((r) => r.cuts) / n, 3),
    swapsPerGame: round(sum((r) => r.swaps) / n, 3),
    skipsPerGame: round(sum((r) => r.skips) / n, 3),
    deadTurnRate,
    quadrantShare: quadrants.map((q) => (seams === 0 ? 0 : round(q / seams))),
    drawFinalButtonsMedian: drawButtons.length === 0 ? null : quantile(drawButtons, 0.5),
    drawRateAfterLongestRun: round(
      count((r) => r.winner === 'draw' && r.longestRunWinner === null) / n,
    ),
  }
}
