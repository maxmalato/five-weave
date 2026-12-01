import { CELL_COUNT, HUES, MIN_STAMP_DISTANCE, STAMP_COUNT, SYMBOLS } from './constants.ts'
import { CORNER_CELLS, cellAt, chebyshev, colOf, isCorner, rowOf } from './coords.ts'
import type { CellIndex, HueId, RugLayout, StampId, SymbolId } from './types.ts'
import { at } from './util.ts'

/** StampId a partir do símbolo e da cor. */
export function stampId(symbol: SymbolId, hue: HueId): StampId {
  return SYMBOLS.indexOf(symbol) * HUES.length + HUES.indexOf(hue)
}

export const symbolOf = (stamp: StampId): SymbolId => at(SYMBOLS, Math.floor(stamp / HUES.length))

export const hueOf = (stamp: StampId): HueId => at(HUES, stamp % HUES.length)

export const isStampId = (value: unknown): value is StampId =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0 && value < STAMP_COUNT

/** Estampa da casa, ou `null` se for Borla. */
export function stampOfCell(rug: RugLayout, cell: CellIndex): StampId | null {
  return rug.cells[cell] ?? null
}

/** Borla: canto do tapete, vale como botão de qualquer linha. */
export const isTassel = (rug: RugLayout, cell: CellIndex): boolean => rug.cells[cell] === null

// Índice estampa → casas, calculado uma vez por tapete (memorização pura).
const stampIndexCache = new WeakMap<RugLayout, readonly (readonly CellIndex[])[]>()

function stampIndex(rug: RugLayout): readonly (readonly CellIndex[])[] {
  let index = stampIndexCache.get(rug)
  if (index === undefined) {
    const lists: CellIndex[][] = Array.from({ length: STAMP_COUNT }, () => [])
    rug.cells.forEach((stamp, cell) => {
      if (stamp !== null) lists[stamp]?.push(cell)
    })
    index = lists
    stampIndexCache.set(rug, index)
  }
  return index
}

/** As casas com esta estampa (exatamente 2 num tapete válido). */
export function cellsOfStamp(rug: RugLayout, stamp: StampId): readonly CellIndex[] {
  return stampIndex(rug)[stamp] ?? []
}

/** Problema encontrado ao validar um tapete. */
export interface RugIssue {
  readonly code:
    | 'wrong-length'
    | 'corner-not-tassel'
    | 'tassel-not-corner'
    | 'invalid-stamp'
    | 'stamp-count'
    | 'stamp-too-close'
    | 'neighbor-same-symbol'
  readonly detail: string
}

/**
 * Restrições DURAS do tapete (regras, 3.3): 4 Borlas nos cantos; 48 estampas, cada uma
 * exatamente 2 vezes; as 2 casas da mesma estampa a distância de Chebyshev ≥ 3; casas
 * vizinhas (8 vizinhas) nunca com o mesmo símbolo. Lista vazia = tapete válido.
 */
export function validateRugLayout(rug: RugLayout): RugIssue[] {
  const issues: RugIssue[] = []
  if (rug.cells.length !== CELL_COUNT) {
    return [{ code: 'wrong-length', detail: `${String(rug.cells.length)} casas` }]
  }
  const counts = new Array<number>(STAMP_COUNT).fill(0)
  rug.cells.forEach((stamp, cell) => {
    if (isCorner(cell)) {
      if (stamp !== null) issues.push({ code: 'corner-not-tassel', detail: `casa ${String(cell)}` })
    } else if (stamp === null) {
      issues.push({ code: 'tassel-not-corner', detail: `casa ${String(cell)}` })
    } else if (!isStampId(stamp)) {
      issues.push({ code: 'invalid-stamp', detail: `casa ${String(cell)}` })
    } else {
      counts[stamp] = (counts[stamp] ?? 0) + 1
    }
  })
  counts.forEach((count, stamp) => {
    if (count !== 2) {
      issues.push({ code: 'stamp-count', detail: `estampa ${String(stamp)}: ${String(count)}` })
    }
  })
  if (issues.length > 0) return issues

  for (let stamp = 0; stamp < STAMP_COUNT; stamp++) {
    const [a, b] = rug.cells.flatMap((s, cell) => (s === stamp ? [cell] : []))
    if (a !== undefined && b !== undefined && chebyshev(a, b) < MIN_STAMP_DISTANCE) {
      issues.push({ code: 'stamp-too-close', detail: `estampa ${String(stamp)}` })
    }
  }
  for (let cell = 0; cell < CELL_COUNT; cell++) {
    const stamp = rug.cells[cell]
    if (stamp === null || stamp === undefined) continue
    // Só olha vizinhas "para frente" para não contar o mesmo par duas vezes.
    for (const [dr, dc] of [
      [0, 1],
      [1, -1],
      [1, 0],
      [1, 1],
    ] as const) {
      const other = cellAt(rowOf(cell) + dr, colOf(cell) + dc)
      if (other === null) continue
      const otherStamp = rug.cells[other]
      if (
        otherStamp !== null &&
        otherStamp !== undefined &&
        symbolOf(otherStamp) === symbolOf(stamp)
      ) {
        issues.push({
          code: 'neighbor-same-symbol',
          detail: `casas ${String(cell)} e ${String(other)}`,
        })
      }
    }
  }
  return issues
}

export { CORNER_CELLS }
