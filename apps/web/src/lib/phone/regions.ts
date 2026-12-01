import { cellAt, type CellIndex } from '@five-weave/engine'
import type { MessageKey } from '@five-weave/content'

/** As 4 partes do tapete para a Agulha e a Tesoura em 2 passos (5 × 5 casas cada). */
export interface Region {
  readonly id: 'tl' | 'tr' | 'bl' | 'br'
  readonly name: MessageKey
  readonly row0: number
  readonly col0: number
  readonly cols: string
  readonly rows: string
}

export const REGIONS: readonly Region[] = [
  { id: 'tl', name: 'regionTopLeft', row0: 0, col0: 0, cols: 'A–E', rows: '1–5' },
  { id: 'tr', name: 'regionTopRight', row0: 0, col0: 5, cols: 'F–J', rows: '1–5' },
  { id: 'bl', name: 'regionBottomLeft', row0: 5, col0: 0, cols: 'A–E', rows: '6–10' },
  { id: 'br', name: 'regionBottomRight', row0: 5, col0: 5, cols: 'F–J', rows: '6–10' },
]

/** As 25 casas da parte, linha a linha. */
export function regionCells(region: Region): CellIndex[] {
  const cells: CellIndex[] = []
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      const cell = cellAt(region.row0 + r, region.col0 + c)
      if (cell !== null) cells.push(cell)
    }
  }
  return cells
}
