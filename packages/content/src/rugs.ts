import type { RugLayout } from '@five-weave/engine'
import rug1Json from '../rugs/rug-1.json' with { type: 'json' }
import { parseData, rugLayoutSchema } from './schemas.ts'

/**
 * Tapete do jogo na v1: `rug-1`, gerado pelo `rug:generate` (semente 20261201) com as
 * restrições duras e as metas suaves (regras, 3.3). Original: nunca digitado nem copiado.
 */
export const DEFAULT_RUG_ID = 'rug-1'

const rugList: readonly RugLayout[] = [parseData(rugLayoutSchema, rug1Json, 'rugs/rug-1.json')]

/** Tapetes disponíveis, por id. */
export const rugs: Readonly<Record<string, RugLayout>> = Object.fromEntries(
  rugList.map((rug) => [rug.id, rug]),
)

/** O tapete com este id, ou `undefined`. */
export const getRug = (id: string): RugLayout | undefined => rugs[id]
