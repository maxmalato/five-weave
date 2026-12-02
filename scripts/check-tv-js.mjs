// Navegadores de Smart TV são antigos (spec, seção 2). O build converte a sintaxe para
// ES2017, mas não cria funções novas. Esta checagem falha se o JavaScript do app usar uma
// função que não existe no Chromium 63 (base da mesa) e que não está em
// apps/web/src/polyfills.ts.
// Uso: node scripts/check-tv-js.mjs (depois de `pnpm --filter @five-weave/web build`).
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'apps/web/dist/assets')

/** Função → versão do Chromium em que apareceu. */
const TOO_NEW = [
  [/\bstructuredClone\b/, 'structuredClone (Chromium 98)'],
  [/\.at\(/, 'Array/String.prototype.at (Chromium 92)'],
  [/\bObject\.hasOwn\b/, 'Object.hasOwn (Chromium 93)'],
  [/\.findLast(Index)?\(/, 'findLast (Chromium 97)'],
  [/\.(toSorted|toReversed|toSpliced)\(/, 'toSorted/toReversed/toSpliced (Chromium 110)'],
  [/\bPromise\.(any|withResolvers)\b/, 'Promise.any/withResolvers (Chromium 85+)'],
  [/\bPromise\.allSettled\b/, 'Promise.allSettled (Chromium 76)'],
  [/\bArray\.fromAsync\b/, 'Array.fromAsync (Chromium 121)'],
  [/\bAbortSignal\.(timeout|any)\b/, 'AbortSignal.timeout/any (Chromium 103+)'],
  [/\bIntl\.Segmenter\b/, 'Intl.Segmenter (Chromium 87)'],
  [/\.matchAll\(/, 'String.prototype.matchAll (Chromium 73)'],
  [/\brandomUUID\b/, 'crypto.randomUUID (Chromium 92)'],
  [/\b(WeakRef|FinalizationRegistry)\b/, 'WeakRef/FinalizationRegistry (Chromium 84)'],
]

const problems = []
if (!existsSync(dist)) {
  console.log('Aviso: rode o build do app web antes para conferir o JavaScript gerado.')
} else {
  for (const file of readdirSync(dist).filter((f) => f.endsWith('.js'))) {
    const js = readFileSync(join(dist, file), 'utf8')
    for (const [pattern, name] of TOO_NEW) {
      if (pattern.test(js)) problems.push(`${file}: usa ${name}`)
    }
  }
}

if (problems.length > 0) {
  console.error('JavaScript novo demais para navegadores de Smart TV antigos:')
  for (const p of problems) console.error(`  ${p}`)
  process.exit(1)
}
console.log('JavaScript da TV: ok.')
