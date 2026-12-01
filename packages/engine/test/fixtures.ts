import type { RugLayout, RulesData } from '../src/index.ts'
import rugJson from './fixtures/rug-test.json' with { type: 'json' }

/**
 * Dados de teste do motor. Os valores são os iniciais das regras (seção 4: sempre 3 linhas), copiados aqui para
 * o motor não depender do content (que depende do motor). O content testa os dados reais.
 */
export const RULES: RulesData = {
  patchCounts: { stampCopies: 2, needles: 4, scissors: 4 },
  handSizeByPlayers: {
    '3': 6,
    '4': 6,
    '5': 5,
    '6': 5,
    '7': 4,
    '8': 4,
    '9': 4,
    '10': 3,
    '11': 3,
    '12': 3,
  },
  handBonusByTeamSize: { '1': 0, '2': 0, '3': 0, '4': 0 },
  seamsToWin: 1,
  teamSize: { min: 1, max: 4 },
  teamOrder: ['plum', 'ivory', 'graphite'],
}

/** Tapete de teste gerado pelo `rug:generate` (semente 1). Não é o tapete do jogo. */
export const RUG: RugLayout = rugJson
