import { STAMP_COUNT } from './constants.ts'
import type { PatchCounts, PatchId, PatchKind } from './types.ts'

/** Total de retalhos no jogo (104 com os valores iniciais). */
export const totalPatches = (counts: PatchCounts): number =>
  STAMP_COUNT * counts.stampCopies + counts.needles + counts.scissors

/** Todos os PatchId, em ordem. */
export const allPatchIds = (counts: PatchCounts): PatchId[] =>
  Array.from({ length: totalPatches(counts) }, (_, i) => i)

/**
 * Tipo do retalho. Os ids são derivados das quantidades: primeiro as estampas
 * (patchId = stamp * stampCopies + copy), depois as Agulhas, depois as Tesouras.
 * Devolve `null` para um id fora do intervalo.
 */
export function patchKind(id: PatchId, counts: PatchCounts): PatchKind | null {
  if (!Number.isInteger(id) || id < 0) return null
  const stampTotal = STAMP_COUNT * counts.stampCopies
  if (id < stampTotal) return { kind: 'stamp', stamp: Math.floor(id / counts.stampCopies) }
  if (id < stampTotal + counts.needles) return { kind: 'needle' }
  if (id < stampTotal + counts.needles + counts.scissors) return { kind: 'scissors' }
  return null
}
