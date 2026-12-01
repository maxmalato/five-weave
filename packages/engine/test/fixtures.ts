import type { RugLayout, RulesData } from '../src/index.ts'
import rugJson from './fixtures/rug-test.json' with { type: 'json' }

/**
 * Dados de teste do motor. Os valores são os iniciais das regras (seção 4), copiados aqui para
 * o motor não depender do content (que depende do motor). O content testa os dados reais.
 */
export const RULES: RulesData = {
  patchCounts: { stampCopies: 2, needles: 4, scissors: 4 },
  handSizeByPlayers: { '2': 7, '3': 6, '4': 6, '6': 5, '8': 4, '9': 4, '10': 3, '12': 3 },
  formations: [
    { players: 2, teams: 2, seamsToWin: 2 },
    { players: 3, teams: 3, seamsToWin: 1 },
    { players: 4, teams: 2, seamsToWin: 2 },
    { players: 6, teams: 2, seamsToWin: 2 },
    { players: 6, teams: 3, seamsToWin: 1 },
    { players: 8, teams: 2, seamsToWin: 2 },
    { players: 9, teams: 3, seamsToWin: 1 },
    { players: 10, teams: 2, seamsToWin: 2 },
    { players: 12, teams: 2, seamsToWin: 2 },
    { players: 12, teams: 3, seamsToWin: 1 },
  ],
  teamOrder: ['plum', 'ivory', 'graphite'],
}

/** Tapete de teste gerado pelo `rug:generate` (semente 1). Não é o tapete do jogo. */
export const RUG: RugLayout = rugJson
