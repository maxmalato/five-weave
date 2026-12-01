import type { RugLayout } from '@five-weave/engine'
import rugDevJson from '../rugs/rug-dev.json' with { type: 'json' }
import { parseData, rugLayoutSchema } from './schemas.ts'

/**
 * Tapete PROVISÓRIO de desenvolvimento (gerado pelo `rug:generate`, semente 20261201, só com
 * as restrições duras). NÃO é o tapete do jogo: o `rug-1` final nasce na Etapa 2.
 */
export const DEV_RUG_ID = 'rug-dev'

const rugList: readonly RugLayout[] = [parseData(rugLayoutSchema, rugDevJson, 'rugs/rug-dev.json')]

/** Tapetes disponíveis, por id. */
export const rugs: Readonly<Record<string, RugLayout>> = Object.fromEntries(
  rugList.map((rug) => [rug.id, rug]),
)

/** O tapete com este id, ou `undefined`. */
export const getRug = (id: string): RugLayout | undefined => rugs[id]
