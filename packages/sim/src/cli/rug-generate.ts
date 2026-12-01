/**
 * Gera um tapete e grava o JSON.
 * Uso: pnpm --filter @five-weave/sim rug:generate --id rug-1 --seed N --out <arquivo> [--hard-only]
 * Com --hard-only, só as restrições duras (como o tapete de teste do motor).
 */
import { writeFileSync } from 'node:fs'
import { parseArgs } from 'node:util'
import { validateRugLayout } from '@five-weave/engine'
import { formatRugJson, generateRug } from '../rug-generator.ts'

const { values } = parseArgs({
  options: {
    id: { type: 'string' },
    seed: { type: 'string' },
    out: { type: 'string' },
    'hard-only': { type: 'boolean', default: false },
  },
})

if (values.id === undefined || values.seed === undefined || values.out === undefined) {
  console.error('Uso: rug:generate --id <id> --seed <inteiro> --out <arquivo.json>')
  process.exit(1)
}

const seed = Number(values.seed)
const rug = generateRug({ id: values.id, seed, mode: values['hard-only'] ? 'hard' : 'full' })
const issues = validateRugLayout(rug)
if (issues.length > 0) {
  console.error('O tapete gerado não passou na validação:', issues)
  process.exit(1)
}
writeFileSync(values.out, formatRugJson(rug))
console.log(`Tapete ${rug.id} (semente ${String(seed)}) gravado em ${values.out}.`)
