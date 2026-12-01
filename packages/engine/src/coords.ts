import { CELL_COUNT, COLUMN_LETTERS, RUG_SIZE } from './constants.ts'
import type { CellIndex } from './types.ts'

/** Linha (0 = linha 1, no topo) de uma casa. */
export const rowOf = (cell: CellIndex): number => Math.floor(cell / RUG_SIZE)

/** Coluna (0 = coluna A) de uma casa. */
export const colOf = (cell: CellIndex): number => cell % RUG_SIZE

/** Índice da casa, ou `null` fora do tapete. */
export function cellAt(row: number, col: number): CellIndex | null {
  if (row < 0 || row >= RUG_SIZE || col < 0 || col >= RUG_SIZE) return null
  return row * RUG_SIZE + col
}

/** Confere se o valor é um índice de casa válido (inteiro de 0 a 99). */
export const isCellIndex = (value: unknown): value is CellIndex =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0 && value < CELL_COUNT

/** Os 4 cantos do tapete (as Borlas). */
export const CORNER_CELLS: readonly CellIndex[] = [
  0,
  RUG_SIZE - 1,
  CELL_COUNT - RUG_SIZE,
  CELL_COUNT - 1,
]

export const isCorner = (cell: CellIndex): boolean => CORNER_CELLS.includes(cell)

/** Coordenada legível: 22 → "C3" (coluna C, linha 3). */
export function coordOf(cell: CellIndex): string {
  if (!isCellIndex(cell)) throw new RangeError(`Casa inválida: ${String(cell)}`)
  return `${COLUMN_LETTERS.charAt(colOf(cell))}${String(rowOf(cell) + 1)}`
}

/** Lê uma coordenada ("C4", "c4", " J10 ") e devolve o índice, ou `null` se for inválida. */
export function parseCoord(text: string): CellIndex | null {
  const match = /^([A-J])(10|[1-9])$/.exec(text.trim().toUpperCase())
  if (match === null) return null
  const [, letter = '', number = ''] = match
  return cellAt(Number(number) - 1, COLUMN_LETTERS.indexOf(letter))
}

/** Distância de Chebyshev entre duas casas (vizinhas, inclusive na diagonal, = 1). */
export const chebyshev = (a: CellIndex, b: CellIndex): number =>
  Math.max(Math.abs(rowOf(a) - rowOf(b)), Math.abs(colOf(a) - colOf(b)))
