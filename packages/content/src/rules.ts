import type { RulesData } from '@five-weave/engine'
import rulesJson from '../data/rules.json' with { type: 'json' }
import { parseData, rulesSchema } from './schemas.ts'

/**
 * Valores de regra calibráveis (regras, seções 2 e 4; spec, seção 7): quantidade de retalhos,
 * tamanho da mão, formações e ordem das linhas. Valores INICIAIS: a Etapa 2 calibra por
 * simulação, mexendo só no `data/rules.json`.
 */
export const rules: RulesData = parseData(rulesSchema, rulesJson, 'data/rules.json')
