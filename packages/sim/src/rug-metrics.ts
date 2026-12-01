import {
  CELL_COUNT,
  DIRECTIONS,
  HUES,
  MIN_STAMP_DISTANCE,
  SEAM_LENGTH,
  STAMP_COUNT,
  SYMBOLS,
  cellAt,
  chebyshev,
  colOf,
  hueOf,
  rowOf,
  symbolOf,
  type CellIndex,
  type RugLayout,
  type StampId,
} from '@five-weave/engine'

/** Todas as janelas de 5 casas em reta (192). */
export const RUG_WINDOWS: readonly (readonly CellIndex[])[] = (() => {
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

/** Quadrante: 0 topo-esquerda, 1 topo-direita, 2 baixo-esquerda, 3 baixo-direita. */
export const quadrantOf = (cell: CellIndex): number =>
  (rowOf(cell) < 5 ? 0 : 2) + (colOf(cell) < 5 ? 0 : 1)

/** Métricas do tapete (regras, 3.3). As duras devem ser zero; as suaves, o menor possível. */
export interface RugMetrics {
  /** Pares de estampa a distância de Chebyshev < 3 (dura). */
  readonly closePairs: number
  /** Pares de vizinhas com o mesmo símbolo (dura). */
  readonly neighborSymbolPairs: number
  /** Janelas de 5 com mais de 1 símbolo repetido (meta 4). */
  readonly windowsSymbolExcess: number
  /** Janelas de 5 com mais de 2 casas da mesma cor (meta 4). */
  readonly windowsHueExcess: number
  /** Estampas com as 2 casas no mesmo quadrante (meta 5). */
  readonly sameQuadrantPairs: number
  /** Soma dos desvios da mistura ideal por quadrante (2 de cada símbolo, 6 de cada cor). */
  readonly quadrantMixDeviation: number
}

function pairsOf(cells: readonly (StampId | null)[]): [CellIndex, CellIndex][] {
  const seen = new Map<StampId, CellIndex>()
  const pairs: [CellIndex, CellIndex][] = []
  cells.forEach((stamp, cell) => {
    if (stamp === null) return
    const first = seen.get(stamp)
    if (first === undefined) seen.set(stamp, cell)
    else pairs.push([first, cell])
  })
  return pairs
}

export function rugMetrics(cells: readonly (StampId | null)[]): RugMetrics {
  const pairs = pairsOf(cells)
  let neighborSymbolPairs = 0
  for (let cell = 0; cell < CELL_COUNT; cell++) {
    const stamp = cells[cell]
    if (stamp === null || stamp === undefined) continue
    for (const [dr, dc] of [
      [0, 1],
      [1, -1],
      [1, 0],
      [1, 1],
    ] as const) {
      const other = cellAt(rowOf(cell) + dr, colOf(cell) + dc)
      if (other === null) continue
      const otherStamp = cells[other]
      if (
        otherStamp !== null &&
        otherStamp !== undefined &&
        symbolOf(otherStamp) === symbolOf(stamp)
      ) {
        neighborSymbolPairs++
      }
    }
  }
  let windowsSymbolExcess = 0
  let windowsHueExcess = 0
  for (const window of RUG_WINDOWS) {
    const stamps = window
      .map((c) => cells[c])
      .filter((s): s is StampId => s !== null && s !== undefined)
    const symbols = new Set(stamps.map(symbolOf))
    if (stamps.length - symbols.size > 1) windowsSymbolExcess++
    const hueCounts = new Map<string, number>()
    for (const s of stamps) hueCounts.set(hueOf(s), (hueCounts.get(hueOf(s)) ?? 0) + 1)
    if (Math.max(0, ...hueCounts.values()) > 2) windowsHueExcess++
  }
  let quadrantMixDeviation = 0
  for (let q = 0; q < 4; q++) {
    const inQuadrant = cells.flatMap((s, cell) => (s !== null && quadrantOf(cell) === q ? [s] : []))
    for (const symbol of SYMBOLS) {
      quadrantMixDeviation += Math.abs(inQuadrant.filter((s) => symbolOf(s) === symbol).length - 2)
    }
    for (const hue of HUES) {
      quadrantMixDeviation += Math.abs(inQuadrant.filter((s) => hueOf(s) === hue).length - 6)
    }
  }
  return {
    closePairs: pairs.filter(([a, b]) => chebyshev(a, b) < MIN_STAMP_DISTANCE).length,
    neighborSymbolPairs,
    windowsSymbolExcess,
    windowsHueExcess,
    sameQuadrantPairs: pairs.filter(([a, b]) => quadrantOf(a) === quadrantOf(b)).length,
    quadrantMixDeviation,
  }
}

/** Custo para o recozimento: restrições duras pesam muito mais que as metas suaves. */
export function rugCost(cells: readonly (StampId | null)[], soft: boolean): number {
  const m = rugMetrics(cells)
  const hard = 1000 * (m.closePairs + m.neighborSymbolPairs)
  if (!soft) return hard
  return (
    hard +
    10 * (m.windowsSymbolExcess + m.windowsHueExcess) +
    10 * m.sameQuadrantPairs +
    2 * m.quadrantMixDeviation
  )
}

export const STAMPS_TOTAL = STAMP_COUNT
export type { RugLayout }
