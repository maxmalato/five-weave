// Orçamento de tamanho do app web (Etapa 6, desempenho em aparelhos modestos): o JavaScript
// comprimido (gzip) que cada aparelho baixa. Falha se passar do limite.
// Uso: node scripts/check-bundle-size.mjs (depois de `pnpm --filter @five-weave/web build`).
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'apps/web/dist/assets')

/** Limites em KB comprimidos. */
const BUDGET = { entry: 55, chunk: 25, total: 95 }

if (!existsSync(dist)) {
  console.log('Aviso: rode o build do app web antes para conferir o tamanho.')
  process.exit(0)
}
const files = readdirSync(dist).filter((f) => f.endsWith('.js'))
const sizes = files.map((f) => ({
  file: f,
  kb: gzipSync(readFileSync(join(dist, f))).length / 1024,
}))
const problems = []
for (const { file, kb } of sizes) {
  const limit = file.startsWith('index-') ? BUDGET.entry : BUDGET.chunk
  if (kb > limit) problems.push(`${file}: ${kb.toFixed(1)} KB (limite ${String(limit)} KB)`)
}
const total = sizes.reduce((sum, s) => sum + s.kb, 0)
if (total > BUDGET.total)
  problems.push(`total: ${total.toFixed(1)} KB (limite ${String(BUDGET.total)} KB)`)

if (problems.length > 0) {
  console.error('JavaScript acima do orçamento (gzip):')
  for (const p of problems) console.error(`  ${p}`)
  process.exit(1)
}
console.log(`Tamanho: ok (${total.toFixed(1)} KB de JavaScript comprimido).`)
