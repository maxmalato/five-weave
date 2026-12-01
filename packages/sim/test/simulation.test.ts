import { botData, getRug, rules } from '@five-weave/content'
import { describe, expect, it } from 'vitest'
import { summarize } from '../src/sim/metrics.ts'
import { phaseOf, runGame, seatsFor, type Scenario } from '../src/sim/run-game.ts'
import { SCENARIOS } from '../src/sim/scenarios.ts'
import { checkTargets, targetsSchema } from '../src/sim/targets.ts'
import targetsJson from '../data/targets.json' with { type: 'json' }

const rug = getRug('rug-dev')
if (rug === undefined) throw new Error('tapete ausente')
const data = { rules, rug, bots: botData }
const scenario: Scenario = { id: 't', sizes: [2, 2, 1], lineup: { kind: 'all', policy: 'ideal' } }

describe('simulação', () => {
  it('assentos na ordem natural da vez', () => {
    expect(seatsFor([2, 2, 1]).map((s) => `${s.id}:${s.team}`)).toEqual([
      's1:plum',
      's2:ivory',
      's3:graphite',
      's4:plum',
      's5:ivory',
    ])
  })

  it('fases pela quantidade de botões', () => {
    expect([0, 19, 20, 49, 50, 96].map(phaseOf)).toEqual([
      'early',
      'early',
      'mid',
      'mid',
      'late',
      'late',
    ])
  })

  it('uma partida é determinística e termina', () => {
    const a = runGame(scenario, data, 42, 0)
    expect(runGame(scenario, data, 42, 0)).toEqual(a)
    expect(a.winner).not.toBe('unfinished')
    expect(a.plays).toBeGreaterThan(0)
  })

  it('no cenário "herói", a linha herói gira a cada partida', () => {
    const hero: Scenario = {
      id: 'h',
      sizes: [1, 1, 1],
      lineup: { kind: 'hero', hero: 'ideal', rest: 'random' },
    }
    expect([0, 1, 2, 3].map((i) => runGame(hero, data, 7, i).heroTeam)).toEqual([
      'plum',
      'ivory',
      'graphite',
      'plum',
    ])
  })

  it('resume e confere as metas', () => {
    const records = Array.from({ length: 20 }, (_, i) => runGame(scenario, data, 100 + i, i))
    const summary = summarize(scenario, records)
    expect(summary.games).toBe(20)
    const total = summary.winRate.plum + summary.winRate.ivory + summary.winRate.graphite
    expect(total + summary.drawRate + summary.unfinishedRate).toBeCloseTo(1, 3)
    const targets = targetsSchema.parse(targetsJson)
    const checks = checkTargets([summary], targets)
    // Formação desigual: metas por linha ficam "a testar".
    const perTeam = checks.filter((c) => /^vitórias da linha (plum|ivory|graphite)$/.test(c.target))
    expect(perTeam).toHaveLength(3)
    expect(perTeam.every((c) => c.provisional)).toBe(true)
  })

  it('os cenários têm ids únicos', () => {
    const ids = SCENARIOS.map((s) => s.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})
