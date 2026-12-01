import type { Summary } from './metrics.ts'
import type { Check } from './targets.ts'

const pct = (v: number) => `${(v * 100).toFixed(1)}%`

export interface ReportMeta {
  readonly rugId: string
  readonly rugSeed: number
  readonly gamesPerScenario: number
  readonly baseSeed: number
  readonly rulesFile: string
  readonly botsFile: string
}

/** Relatório em Markdown (PT-BR). Os números vêm do JSON gerado na mesma execução. */
export function markdownReport(
  meta: ReportMeta,
  summaries: readonly Summary[],
  checks: readonly Check[],
): string {
  const lines: string[] = []
  lines.push(`# Relatório de simulação: tapete \`${meta.rugId}\``)
  lines.push('')
  lines.push(
    `Gerado pelo \`simulate\` (\`packages/sim\`). ${String(meta.gamesPerScenario)} partidas por cenário, sementes ${String(meta.baseSeed)} em diante, tapete \`${meta.rugId}\` (semente ${String(meta.rugSeed)}), regras de \`${meta.rulesFile}\` e bots de \`${meta.botsFile}\`. Os números exatos estão no JSON ao lado.`,
  )
  lines.push('')
  lines.push('## Resultados por cenário')
  lines.push('')
  lines.push(
    '| Cenário | Ameixa | Marfim | Grafite | Empates | Linha que começa | Herói | Jogadas (mediana; p10–p90) | Agulhas | Tesouras | Trocas | Pulos |',
  )
  lines.push('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
  for (const s of summaries) {
    lines.push(
      `| ${s.scenario.id} | ${pct(s.winRate.plum)} | ${pct(s.winRate.ivory)} | ${pct(s.winRate.graphite)} | ${pct(s.drawRate)} | ${pct(s.firstTeamWinRate)} | ${s.heroWinRate === null ? '—' : pct(s.heroWinRate)} | ${String(s.plays.median)}; ${String(s.plays.p10)}–${String(s.plays.p90)} | ${s.needlesPerGame.toFixed(2)} | ${s.cutsPerGame.toFixed(2)} | ${s.swapsPerGame.toFixed(2)} | ${s.skipsPerGame.toFixed(2)} |`,
    )
  }
  lines.push('')
  lines.push('Agulhas, Tesouras, trocas e pulos: média por partida.')
  lines.push('')
  lines.push('## Retalhos sem casa e quadrantes')
  lines.push('')
  lines.push(
    '| Cenário | Turnos com retalho sem casa (início / meio / fim) | Costuras por quadrante (TE / TD / BE / BD) | Botões no tapete nos empates (mediana) | Empates com desempate pela maior fila |',
  )
  lines.push('| --- | --- | --- | --- | --- |')
  for (const s of summaries) {
    const d = s.deadTurnRate
    lines.push(
      `| ${s.scenario.id} | ${pct(d.early)} / ${pct(d.mid)} / ${pct(d.late)} | ${s.quadrantShare.map(pct).join(' / ')} | ${s.drawFinalButtonsMedian === null ? '—' : String(s.drawFinalButtonsMedian)} | ${pct(s.drawRateAfterLongestRun)} |`,
    )
  }
  lines.push('')
  lines.push(
    'Fases pela quantidade de botões no tapete: início (menos de 20), meio (20 a 49), fim (50 ou mais). Quadrante da costura pela casa do meio dela. Última coluna: empates que continuariam empatados se valesse o desempate pela maior fila (proposta, ainda não é regra).',
  )
  lines.push('')
  lines.push('## Metas (regras, seção 9)')
  lines.push('')
  lines.push('| Meta | Cenário | Valor | Esperado | Situação |')
  lines.push('| --- | --- | --- | --- | --- |')
  for (const c of checks) {
    const value =
      c.target.includes('jogadas') || c.target.includes('Tesouras')
        ? c.value.toFixed(2)
        : pct(c.value)
    const status = c.ok ? 'cumpre' : c.provisional ? 'fora (a testar)' : '**fora**'
    lines.push(`| ${c.target} | ${c.scenario} | ${value} | ${c.expected} | ${status} |`)
  }
  lines.push('')
  return lines.join('\n')
}
