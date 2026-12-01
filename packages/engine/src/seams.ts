import { CELL_COUNT, DIRECTIONS, SEAM_LENGTH } from './constants.ts'
import { cellAt, colOf, rowOf } from './coords.ts'
import { isTassel } from './rug.ts'
import type { CellIndex, RugLayout, Seam, TeamId } from './types.ts'

/** A casa vale para a linha: botão da linha ou Borla. */
const owns = (
  rug: RugLayout,
  buttons: readonly (TeamId | null)[],
  team: TeamId,
  cell: CellIndex,
): boolean => buttons[cell] === team || isTassel(rug, cell)

const sharedCells = (a: readonly CellIndex[], b: readonly CellIndex[]): number =>
  a.filter((cell) => b.includes(cell)).length

/** Janela de 5 casas a partir de `cell` deslocada `start` passos na direção; null se sair. */
function windowAt(
  cell: CellIndex,
  [dr, dc]: readonly [number, number],
  start: number,
): CellIndex[] | null {
  const cells: CellIndex[] = []
  for (let k = 0; k < SEAM_LENGTH; k++) {
    const other = cellAt(rowOf(cell) + (start + k) * dr, colOf(cell) + (start + k) * dc)
    if (other === null) return null
    cells.push(other)
  }
  return cells
}

/**
 * Costuras criadas pelo botão que a linha `team` acabou de pôr em `cell` (`buttons` já inclui
 * esse botão). Regras, seção 6, e spec, seção 5:
 *
 * - Em cada uma das 4 direções, considera as janelas de EXATAMENTE 5 casas que contêm `cell`,
 *   com todas as casas da linha (botão ou Borla), e que dividem no máximo 1 casa com cada
 *   costura já feita pela mesma linha (e com as escolhidas nesta jogada).
 * - Vale a primeira janela, a mais perto do topo; na horizontal, a mais perto da esquerda. Na
 *   diagonal que desce para a esquerda, "mais perto do topo" vence (interpretação registrada
 *   nas regras, seção 11).
 * - Duas janelas da mesma reta que dividem só 1 casa (9 casas contínuas completadas pelo botão
 *   do meio) valem as duas.
 * - Direções diferentes podem criar costuras na mesma jogada (dividem só `cell`).
 *
 * As casas de cada costura vêm em ordem, da mais perto do topo/esquerda.
 */
export function newSeams(
  rug: RugLayout,
  buttons: readonly (TeamId | null)[],
  seams: readonly Seam[],
  team: TeamId,
  cell: CellIndex,
): Seam[] {
  if (buttons[cell] !== team) return []
  const blocking: (readonly CellIndex[])[] = seams
    .filter((s) => s.team === team)
    .map((s) => s.cells)
  const created: Seam[] = []
  for (const direction of DIRECTIONS) {
    for (let start = -(SEAM_LENGTH - 1); start <= 0; start++) {
      const cells = windowAt(cell, direction, start)
      if (cells === null) continue
      if (!cells.every((c) => owns(rug, buttons, team, c))) continue
      if (blocking.some((other) => sharedCells(other, cells) > 1)) continue
      created.push({ team, cells })
      blocking.push(cells)
    }
  }
  return created
}

/**
 * Casas travadas: as casas COM BOTÃO (não Borla) que fazem parte de alguma costura. Só os 5
 * botões de cada costura travam; um 6º botão na mesma fila continua cortável.
 */
export function lockedCells(rug: RugLayout, seams: readonly Seam[]): Set<CellIndex> {
  const locked = new Set<CellIndex>()
  for (const seam of seams) {
    for (const cell of seam.cells) if (!isTassel(rug, cell)) locked.add(cell)
  }
  return locked
}

/**
 * Maior fila contínua da linha nas 4 direções (a Borla conta como da linha). Só para exibir
 * ("maior fila 4 de 5"); não decide costura nem vitória. Filas só de Borlas não contam: sem
 * botão no tapete, a maior fila é 0.
 */
export function longestRun(
  rug: RugLayout,
  buttons: readonly (TeamId | null)[],
  team: TeamId,
): number {
  let best = 0
  for (let cell = 0; cell < CELL_COUNT; cell++) {
    if (!owns(rug, buttons, team, cell)) continue
    for (const [dr, dc] of DIRECTIONS) {
      // Só conta a partir do início de cada fila.
      const before = cellAt(rowOf(cell) - dr, colOf(cell) - dc)
      if (before !== null && owns(rug, buttons, team, before)) continue
      let length = 0
      let hasButton = false
      for (let k = 0; ; k++) {
        const next = cellAt(rowOf(cell) + k * dr, colOf(cell) + k * dc)
        if (next === null || !owns(rug, buttons, team, next)) break
        length++
        if (buttons[next] === team) hasButton = true
      }
      if (hasButton) best = Math.max(best, length)
    }
  }
  return best
}
