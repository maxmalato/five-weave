import {
  CELL_COUNT,
  DIRECTIONS,
  SEAM_LENGTH,
  cellAt,
  colOf,
  rowOf,
  type CellIndex,
} from '@five-weave/engine'

/**
 * Todas as janelas de 5 casas em reta do tapete (192: 60 horizontais, 60 verticais e 36 em
 * cada diagonal) e, para cada casa, as janelas que passam por ela (até 20).
 */
export const WINDOWS: readonly (readonly CellIndex[])[] = (() => {
  const windows: CellIndex[][] = []
  for (let start = 0; start < CELL_COUNT; start++) {
    for (const [dr, dc] of DIRECTIONS) {
      const cells: CellIndex[] = []
      for (let k = 0; k < SEAM_LENGTH; k++) {
        const cell = cellAt(rowOf(start) + k * dr, colOf(start) + k * dc)
        if (cell === null) break
        cells.push(cell)
      }
      if (cells.length === SEAM_LENGTH) windows.push(cells)
    }
  }
  return windows
})()

export const WINDOWS_OF_CELL: readonly (readonly number[])[] = Array.from(
  { length: CELL_COUNT },
  (_, cell) => WINDOWS.flatMap((w, i) => (w.includes(cell) ? [i] : [])),
)
