// Garante que o nome público provisório (consulta ao INPI pendente) só aparece na constante
// `appName` do i18n. Documentos (docs/, README, CLAUDE.md) podem citá-lo; o código, não.
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

const SOURCE = 'packages/content/src/i18n/app-name.ts'

const match = /export const appName = '([^']+)'/.exec(readFileSync(SOURCE, 'utf8'))
if (match === null) {
  console.error(`Não encontrei a constante appName em ${SOURCE}.`)
  process.exit(1)
}
const name = match[1].toLowerCase()

const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], {
  encoding: 'utf8',
})
  .split('\n')
  .filter((file) => /^(apps|packages|scripts)\//.test(file) || /^[^/]+\.(c|m)?[jt]s$/.test(file))
  .filter((file) => file !== SOURCE && !file.endsWith('.png'))

const offenders = files.filter((file) => {
  try {
    return readFileSync(file, 'utf8').toLowerCase().includes(name)
  } catch {
    return false // arquivo listado pelo git mas removido do disco
  }
})

if (offenders.length > 0) {
  console.error('O nome do jogo deve vir só da constante appName. Encontrei o nome em:')
  for (const file of offenders) console.error(`  ${file}`)
  process.exit(1)
}
console.log(`appName: ok (${String(files.length)} arquivos conferidos).`)
