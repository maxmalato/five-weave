/**
 * Simulação em lote com bots (fora do pnpm test).
 * Uso: pnpm --filter @five-weave/sim simulate [--games 10000] [--scenarios ids|ci|all]
 *      [--workers N] [--rug rug-1|<arquivo>] [--rules <arquivo>] [--bots <arquivo>]
 *      [--seed 1] [--out reports] [--label nome] [--check]
 * Com --check, termina com erro se alguma meta (que não seja "a testar") sair do intervalo.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import {
  botData,
  botDataSchema,
  getRug,
  parseData,
  rugLayoutSchema,
  rules as defaultRules,
  rulesSchema,
} from '@five-weave/content'
import targetsJson from '../../data/targets.json' with { type: 'json' }
import { summarize } from '../sim/metrics.ts'
import { markdownReport } from '../sim/report.ts'
import { simulateScenario } from '../sim/run.ts'
import { CI_SCENARIOS, SCENARIOS } from '../sim/scenarios.ts'
import { checkTargets, targetsSchema } from '../sim/targets.ts'

const { values } = parseArgs({
  options: {
    games: { type: 'string', default: '10000' },
    scenarios: { type: 'string', default: 'all' },
    workers: { type: 'string' },
    rug: { type: 'string', default: 'rug-1' },
    rules: { type: 'string' },
    bots: { type: 'string' },
    seed: { type: 'string', default: '1' },
    out: { type: 'string', default: 'reports' },
    check: { type: 'boolean', default: false },
    label: { type: 'string' },
  },
})

const readJson = (file: string): unknown => JSON.parse(readFileSync(file, 'utf8'))
const games = Number(values.games)
const baseSeed = Number(values.seed)
const workers = Number(values.workers ?? Math.max(1, availableParallelism()))
const rug = values.rug.endsWith('.json')
  ? parseData(rugLayoutSchema, readJson(values.rug), values.rug)
  : getRug(values.rug)
if (rug === undefined) throw new Error(`Tapete desconhecido: ${values.rug}`)
const rules =
  values.rules === undefined
    ? defaultRules
    : parseData(rulesSchema, readJson(values.rules), values.rules)
const bots =
  values.bots === undefined ? botData : parseData(botDataSchema, readJson(values.bots), values.bots)
const targets = parseData(targetsSchema, targetsJson, 'data/targets.json')

const wanted =
  values.scenarios === 'all'
    ? SCENARIOS
    : values.scenarios === 'ci'
      ? SCENARIOS.filter((s) => CI_SCENARIOS.includes(s.id))
      : SCENARIOS.filter((s) => values.scenarios.split(',').includes(s.id))

const summaries = []
for (const scenario of wanted) {
  const started = performance.now()
  const records = await simulateScenario(scenario, { rules, rug, bots }, games, workers, baseSeed)
  const summary = summarize(scenario, records)
  summaries.push(summary)
  const seconds = ((performance.now() - started) / 1000).toFixed(1)
  console.log(
    `${scenario.id}: Ameixa ${String(summary.winRate.plum)} Marfim ${String(summary.winRate.ivory)} Grafite ${String(summary.winRate.graphite)} empates ${String(summary.drawRate)} (${seconds} s)`,
  )
}

const checks = checkTargets(summaries, targets)
const meta = {
  rugId: rug.id,
  rugSeed: rug.seed,
  gamesPerScenario: games,
  baseSeed,
  rulesFile: values.rules ?? 'packages/content/data/rules.json',
  botsFile: values.bots ?? 'packages/content/data/bots.json',
}
mkdirSync(values.out, { recursive: true })
const base = join(
  values.out,
  `simulation-${rug.id}${values.label === undefined ? '' : `-${values.label}`}`,
)
writeFileSync(`${base}.json`, `${JSON.stringify({ meta, summaries, checks }, null, 2)}\n`)
writeFileSync(`${base}.md`, markdownReport(meta, summaries, checks))
console.log(`Relatório gravado em ${base}.md e ${base}.json.`)

const failed = checks.filter((c) => !c.ok && !c.provisional)
if (failed.length > 0) {
  console.log(`Metas fora do intervalo: ${String(failed.length)}.`)
  for (const c of failed)
    console.log(`  ${c.scenario}: ${c.target} = ${String(c.value)} (esperado ${c.expected})`)
  if (values.check) process.exit(1)
}
