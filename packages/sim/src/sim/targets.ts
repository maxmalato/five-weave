import type { TeamId } from '@five-weave/engine'
import * as z from 'zod/mini'
import type { Summary } from './metrics.ts'
import { isEqualFormation } from './scenarios.ts'

/** `provisional`: meta "a testar", que aparece no relatório mas não quebra o build. */
const provisional = z.optional(z.boolean())
const range = z.strictObject({ min: z.number(), max: z.number(), provisional })
const atLeast = z.strictObject({ min: z.number(), provisional })
const atMost = z.strictObject({ max: z.number(), provisional })

/** Metas da simulação (regras, seção 9). Valores iniciais, em dados. */
export const targetsSchema = z.strictObject({
  teamWinRate: range,
  firstTeamWinRate: range,
  skillWinRate: atLeast,
  medianPlays: range,
  /** Empates com bots ideais (todas as formações). */
  drawRate: atMost,
  /** Empates com bots casuais, mais parecidos com pessoas. */
  casualDrawRate: atMost,
  cutsPerGame: atLeast,
  quadrantShare: atMost,
})
export type Targets = z.infer<typeof targetsSchema>

export interface Check {
  readonly target: string
  readonly scenario: string
  readonly value: number
  readonly expected: string
  readonly ok: boolean
  /** Meta ainda "a testar" (não quebra o build). */
  readonly provisional: boolean
}

const TEAMS: readonly TeamId[] = ['plum', 'ivory', 'graphite']
const pct = (v: number) => `${(v * 100).toFixed(1)}%`

/** Confere as metas em cada cenário em que elas se aplicam. */
export function checkTargets(summaries: readonly Summary[], targets: Targets): Check[] {
  const checks: Check[] = []
  const inRange = (v: number, r: { min: number; max: number }) => v >= r.min && v <= r.max
  for (const s of summaries) {
    const id = s.scenario.id
    const lineup = s.scenario.lineup
    if (lineup.kind === 'all' && lineup.policy === 'ideal') {
      const equal = isEqualFormation(s.scenario.sizes)
      for (const team of TEAMS) {
        checks.push({
          target: `vitórias da linha ${team}`,
          scenario: id,
          value: s.winRate[team],
          expected: `${pct(targets.teamWinRate.min)} a ${pct(targets.teamWinRate.max)}`,
          ok: inRange(s.winRate[team], targets.teamWinRate),
          provisional: !equal || targets.teamWinRate.provisional === true,
        })
      }
      checks.push({
        target: 'vitórias da linha que começa',
        scenario: id,
        value: s.firstTeamWinRate,
        expected: `${pct(targets.firstTeamWinRate.min)} a ${pct(targets.firstTeamWinRate.max)}`,
        ok: inRange(s.firstTeamWinRate, targets.firstTeamWinRate),
        provisional: targets.firstTeamWinRate.provisional === true,
      })
      checks.push({
        target: 'empates',
        scenario: id,
        value: s.drawRate,
        expected: `até ${pct(targets.drawRate.max)}`,
        ok: s.drawRate <= targets.drawRate.max,
        provisional: targets.drawRate.provisional === true,
      })
      checks.push({
        target: 'Tesouras por partida',
        scenario: id,
        value: s.cutsPerGame,
        expected: `pelo menos ${String(targets.cutsPerGame.min)}`,
        ok: s.cutsPerGame >= targets.cutsPerGame.min,
        provisional: targets.cutsPerGame.provisional === true,
      })
      const maxQuadrant = Math.max(...s.quadrantShare)
      checks.push({
        target: 'maior fatia de costuras num quadrante',
        scenario: id,
        value: maxQuadrant,
        expected: `até ${pct(targets.quadrantShare.max)}`,
        ok: maxQuadrant <= targets.quadrantShare.max,
        provisional: targets.quadrantShare.provisional === true,
      })
      if (id === 'ideal-1-1-1') {
        checks.push({
          target: 'mediana de jogadas',
          scenario: id,
          value: s.plays.median,
          expected: `${String(targets.medianPlays.min)} a ${String(targets.medianPlays.max)}`,
          ok: inRange(s.plays.median, targets.medianPlays),
          provisional: targets.medianPlays.provisional === true,
        })
      }
    }
    if (lineup.kind === 'all' && lineup.policy === 'casual') {
      checks.push({
        target: 'empates (bots casuais)',
        scenario: id,
        value: s.drawRate,
        expected: `até ${pct(targets.casualDrawRate.max)}`,
        ok: s.drawRate <= targets.casualDrawRate.max,
        provisional: targets.casualDrawRate.provisional === true,
      })
    }
    if (s.heroWinRate !== null) {
      checks.push({
        target: 'bot ideal contra 2 aleatórios',
        scenario: id,
        value: s.heroWinRate,
        expected: `pelo menos ${pct(targets.skillWinRate.min)}`,
        ok: s.heroWinRate >= targets.skillWinRate.min,
        provisional: targets.skillWinRate.provisional === true,
      })
    }
  }
  return checks
}
