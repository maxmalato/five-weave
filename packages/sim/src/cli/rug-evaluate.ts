/**
 * Avalia um tapete: restrições duras e metas suaves (regras, 3.3) e, com --games, o equilíbrio
 * em simulação (vitórias por linha e costuras por quadrante, bots ideais).
 * Uso: pnpm --filter @five-weave/sim rug:evaluate --rug rug-1 [--games 2000] [--out reports]
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import { botData, getRug, parseData, rugLayoutSchema, rules } from '@five-weave/content'
import { validateRugLayout } from '@five-weave/engine'
import { rugMetrics } from '../rug-metrics.ts'
import { summarize } from '../sim/metrics.ts'
import { simulateScenario } from '../sim/run.ts'
import { SCENARIOS } from '../sim/scenarios.ts'

const { values } = parseArgs({
  options: {
    rug: { type: 'string', default: 'rug-1' },
    games: { type: 'string', default: '0' },
    out: { type: 'string', default: 'reports' },
  },
})

const rug = values.rug.endsWith('.json')
  ? parseData(rugLayoutSchema, JSON.parse(readFileSync(values.rug, 'utf8')), values.rug)
  : getRug(values.rug)
if (rug === undefined) throw new Error(`Tapete desconhecido: ${values.rug}`)

const hard = validateRugLayout(rug)
const metrics = rugMetrics(rug.cells)
const lines = [
  `# Avaliação do tapete \`${rug.id}\` (semente ${String(rug.seed)})`,
  '',
  '| Medida | Valor | Meta |',
  '| --- | --- | --- |',
  `| Restrições duras quebradas | ${String(hard.length)} | 0 |`,
  `| Janelas de 5 com símbolo repetido mais de 1 vez | ${String(metrics.windowsSymbolExcess)} | 0 |`,
  `| Janelas de 5 com mais de 2 casas da mesma cor | ${String(metrics.windowsHueExcess)} | 0 |`,
  `| Estampas com as 2 casas no mesmo quadrante | ${String(metrics.sameQuadrantPairs)} | 0 |`,
  `| Desvio da mistura por quadrante (2 de cada símbolo, 6 de cada cor) | ${String(metrics.quadrantMixDeviation)} | 0 |`,
  '',
]

const games = Number(values.games)
const balance = []
if (games > 0) {
  lines.push(`## Equilíbrio em simulação (${String(games)} partidas, bots ideais)`, '')
  lines.push(
    '| Cenário | Ameixa | Marfim | Grafite | Empates | Costuras por quadrante (TE / TD / BE / BD) |',
  )
  lines.push('| --- | --- | --- | --- | --- | --- |')
  const pct = (v: number) => `${(v * 100).toFixed(1)}%`
  for (const scenario of SCENARIOS.filter((s) =>
    ['ideal-1-1-1', 'ideal-2-2-2', 'ideal-4-4-4'].includes(s.id),
  )) {
    const records = await simulateScenario(
      scenario,
      { rules, rug, bots: botData },
      games,
      availableParallelism(),
      1,
    )
    const s = summarize(scenario, records)
    balance.push(s)
    lines.push(
      `| ${scenario.id} | ${pct(s.winRate.plum)} | ${pct(s.winRate.ivory)} | ${pct(s.winRate.graphite)} | ${pct(s.drawRate)} | ${s.quadrantShare.map(pct).join(' / ')} |`,
    )
  }
  lines.push('')
}

mkdirSync(values.out, { recursive: true })
const base = join(values.out, `rug-${rug.id}`)
writeFileSync(`${base}.md`, lines.join('\n'))
writeFileSync(
  `${base}.json`,
  `${JSON.stringify({ rug: { id: rug.id, seed: rug.seed }, hard, metrics, balance }, null, 2)}\n`,
)
console.log(lines.join('\n'))
if (hard.length > 0) process.exit(1)
