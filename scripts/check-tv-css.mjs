// Navegadores de Smart TV são antigos (spec, seção 2). Esta checagem garante que:
// 1. o CSS gerado pelo build do app web não usa :where(), :is(), aspect-ratio, inset nem
//    clip-path (o navegador antigo ignora a regra inteira);
// 2. as telas da mesa e as peças não usam `gap` em flexbox (só em grid, com cuidado).
// Uso: node scripts/check-tv-css.mjs (depois de `pnpm --filter @five-weave/web build`).
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

// Caminhos a partir da raiz do repositório, de onde quer que o script seja chamado.
const root = join(dirname(fileURLToPath(import.meta.url)), '..')

const problems = []

const dist = join(root, 'apps/web/dist/assets')
if (existsSync(dist)) {
  for (const file of readdirSync(dist).filter((f) => f.endsWith('.css'))) {
    const css = readFileSync(join(dist, file), 'utf8')
    for (const [pattern, name] of [
      [/:where\(/, ':where()'],
      [/:is\(/, ':is()'],
      [/aspect-ratio/, 'aspect-ratio'],
      [/(^|[;{\s])inset\s*:/, 'inset'],
      [/clip-path/, 'clip-path'],
    ]) {
      if (pattern.test(css)) problems.push(`${file}: usa ${name}`)
    }
  }
} else {
  console.log('Aviso: rode o build do app web antes para conferir o CSS gerado.')
}

for (const dir of ['apps/web/src/lib/table', 'apps/web/src/lib/pieces']) {
  for (const file of readdirSync(join(root, dir)).filter((f) => f.endsWith('.svelte'))) {
    const style =
      /<style>([\s\S]*?)<\/style>/.exec(readFileSync(join(root, dir, file), 'utf8'))?.[1] ?? ''
    if (/(^|[;{\s])(row-|column-)?gap\s*:/m.test(style)) {
      problems.push(`${dir}/${file}: usa gap (evite flexbox gap na mesa)`)
    }
  }
}

if (problems.length > 0) {
  console.error('CSS incompatível com navegadores de Smart TV antigos:')
  for (const p of problems) console.error(`  ${p}`)
  process.exit(1)
}
console.log('CSS da TV: ok.')
