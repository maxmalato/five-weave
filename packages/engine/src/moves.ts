import { CELL_COUNT } from './constants.ts'
import { patchKind } from './patches.ts'
import { cellsOfStamp, isTassel } from './rug.ts'
import { lockedCells } from './seams.ts'
import type { CellIndex, GameState, LegalMoves, PatchId, SeatId, TeamId } from './types.ts'

/** Linha do assento. Lança erro para assento desconhecido. */
export function teamOf(state: GameState, seat: SeatId): TeamId {
  const found = state.config.seats.find((s) => s.id === seat)
  if (found === undefined) throw new Error('Assento desconhecido.')
  return found.team
}

/** Casas livres (sem botão e que não são Borla). */
export function freeCells(state: GameState): CellIndex[] {
  const cells: CellIndex[] = []
  for (let cell = 0; cell < CELL_COUNT; cell++) {
    if (state.buttons[cell] === null && !isTassel(state.rug, cell)) cells.push(cell)
  }
  return cells
}

/** Alvos da Tesoura: botões de outra linha que não estão travados numa costura. */
export function cutTargets(state: GameState, team: TeamId): CellIndex[] {
  const locked = lockedCells(state.rug, state.seams)
  const targets: CellIndex[] = []
  state.buttons.forEach((owner, cell) => {
    if (owner !== null && owner !== team && !locked.has(cell)) targets.push(cell)
  })
  return targets
}

/**
 * Casas em que o retalho pode ser jogado: estampa → as casas livres entre as 2 da estampa;
 * Agulha → qualquer casa livre (nunca Borla); Tesoura → `cutTargets`.
 */
export function playableCells(state: GameState, seat: SeatId, patchId: PatchId): CellIndex[] {
  const kind = patchKind(patchId, state.patchCounts)
  if (kind === null) return []
  switch (kind.kind) {
    case 'stamp':
      return cellsOfStamp(state.rug, kind.stamp).filter((cell) => state.buttons[cell] === null)
    case 'needle':
      return freeCells(state)
    case 'scissors':
      return cutTargets(state, teamOf(state, seat))
  }
}

/** "Retalho sem casa": nenhuma casa jogável (regras, seção 5). */
export const isDead = (state: GameState, seat: SeatId, patchId: PatchId): boolean =>
  playableCells(state, seat, patchId).length === 0

/** Há retalho para comprar (no saco ou no cesto, que é reembaralhado). */
export const canDraw = (state: GameState): boolean => state.bag.length + state.basket.length > 0

/**
 * O assento não tem jogada possível e o turno deve ser pulado: nenhum retalho da mão tem
 * casa E (já trocou neste turno, ou não há o que comprar, ou a mão está vazia). No início do
 * turno, com retalho sem casa e troca possível, a pessoa ESCOLHE trocar: não há pulo.
 */
export function isStuck(state: GameState, seat: SeatId): boolean {
  const hand = state.hands[seat] ?? []
  if (!hand.every((patchId) => isDead(state, seat, patchId))) return false
  return state.swapped || !canDraw(state) || hand.length === 0
}

/** Jogadas do assento: derivadas só da própria mão e do tapete. O servidor sempre revalida. */
export function legalMoves(state: GameState, seat: SeatId): LegalMoves {
  const patches = (state.hands[seat] ?? []).map((patchId) => {
    const cells = playableCells(state, seat, patchId)
    return { patchId, cells, dead: cells.length === 0 }
  })
  const canSwap =
    state.status === 'playing' &&
    state.current === seat &&
    !state.swapped &&
    canDraw(state) &&
    patches.some((p) => p.dead)
  return { patches, canSwap }
}
