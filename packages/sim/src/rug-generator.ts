import { rugCost } from './rug-metrics.ts'
import {
  CELL_COUNT,
  CORNER_CELLS,
  MIN_STAMP_DISTANCE,
  STAMP_COUNT,
  cellAt,
  chebyshev,
  colOf,
  createRng,
  nextInt,
  rowOf,
  shuffle,
  symbolOf,
  type CellIndex,
  type RngState,
  type RugLayout,
  type StampId,
} from '@five-weave/engine'

/**
 * Gerador de tapete (regras, 3.3), com o PRNG do motor: mesma semente → mesmo tapete.
 *
 * - Modo `hard`: só as restrições duras. Parte de uma permutação aleatória das 96 estampas
 *   (48 × 2) nas casas que não são cantos e melhora por busca local (trocas de casas com
 *   recozimento simulado). Gerou o tapete de teste do motor (e o antigo `rug-dev` provisório).
 * - Modo `full` (padrão): parte do resultado `hard` e continua o recozimento com as metas
 *   suaves (janelas de 5 sem símbolo repetido mais de 1 vez nem mais de 2 casas da mesma cor;
 *   gêmeas em quadrantes diferentes; mistura parecida por quadrante), sem nunca aceitar um
 *   tapete que quebre as restrições duras. Gera o `rug-1`.
 */

export interface GenerateRugOptions {
  readonly id: string
  readonly seed: number
  /** `full` (padrão) com as metas suaves; `hard` só com as restrições duras. */
  readonly mode?: 'hard' | 'full'
  /** Limite de trocas por tentativa no modo `hard` (padrão: 200 mil). */
  readonly maxSteps?: number
  /** Trocas do recozimento das metas suaves (padrão: 300 mil). */
  readonly softSteps?: number
}

const NEIGHBOR_OFFSETS = [
  [-1, -1],
  [-1, 0],
  [-1, 1],
  [0, -1],
  [0, 1],
  [1, -1],
  [1, 0],
  [1, 1],
] as const

const neighbors: readonly (readonly CellIndex[])[] = Array.from({ length: CELL_COUNT }, (_, cell) =>
  NEIGHBOR_OFFSETS.flatMap(([dr, dc]) => {
    const other = cellAt(rowOf(cell) + dr, colOf(cell) + dc)
    return other === null ? [] : [other]
  }),
)

/** Custo local de uma casa: vizinhas com o mesmo símbolo + gêmea perto demais. */
function cellCost(cells: readonly (StampId | null)[], cell: CellIndex): number {
  const stamp = cells[cell]
  if (stamp === null || stamp === undefined) return 0
  let cost = 0
  const symbol = symbolOf(stamp)
  for (const other of neighbors[cell] ?? []) {
    const otherStamp = cells[other]
    if (otherStamp !== null && otherStamp !== undefined && symbolOf(otherStamp) === symbol) cost++
  }
  for (let other = 0; other < CELL_COUNT; other++) {
    if (other !== cell && cells[other] === stamp && chebyshev(cell, other) < MIN_STAMP_DISTANCE) {
      cost++
    }
  }
  return cost
}

const totalCost = (cells: readonly (StampId | null)[]): number =>
  cells.reduce<number>((sum, _, cell) => sum + cellCost(cells, cell), 0)

function draw(rng: RngState, max: number): [number, RngState] {
  const drawn = nextInt(rng, max)
  return [drawn.value, drawn.rng]
}

/** Gera um tapete que cumpre as restrições duras (e otimiza as suaves no modo `full`). */
export function generateRug(options: GenerateRugOptions): RugLayout {
  const hard = generateHard(options)
  if (options.mode === 'hard') return hard
  return improveSoft(hard, options.softSteps ?? 300_000)
}

/**
 * Recozimento das metas suaves a partir de um tapete válido. Uma troca que quebre uma
 * restrição dura nunca é aceita; guarda o melhor tapete visto.
 */
function improveSoft(start: RugLayout, steps: number): RugLayout {
  let rng = createRng((start.seed ^ 0x2545f491) >>> 0)
  const free = Array.from({ length: CELL_COUNT }, (_, i) => i).filter(
    (cell) => !CORNER_CELLS.includes(cell),
  )
  const cells = [...start.cells]
  let cost = rugCost(cells, true)
  let best = [...cells]
  let bestCost = cost
  const startTemperature = 20
  const endTemperature = 0.05
  for (let step = 0; step < steps && bestCost > 0; step++) {
    const temperature = startTemperature * (endTemperature / startTemperature) ** (step / steps)
    let i: number
    let j: number
    ;[i, rng] = draw(rng, free.length)
    ;[j, rng] = draw(rng, free.length)
    const a = free[i]
    const b = free[j]
    if (a === undefined || b === undefined || cells[a] === cells[b]) continue
    ;[cells[a], cells[b]] = [cells[b] ?? null, cells[a] ?? null]
    const next = rugCost(cells, true)
    const delta = next - cost
    let accept = next < 1000 && delta <= 0
    if (!accept && next < 1000) {
      let roll: number
      ;[roll, rng] = draw(rng, 1_000_000)
      accept = roll / 1_000_000 < Math.exp(-delta / temperature)
    }
    if (accept) {
      cost = next
      if (cost < bestCost) {
        bestCost = cost
        best = [...cells]
      }
    } else {
      ;[cells[a], cells[b]] = [cells[b] ?? null, cells[a] ?? null]
    }
  }
  return { id: start.id, seed: start.seed, cells: best }
}

function generateHard(options: GenerateRugOptions): RugLayout {
  const maxSteps = options.maxSteps ?? 200_000
  let rng = createRng(options.seed)
  const free = Array.from({ length: CELL_COUNT }, (_, i) => i).filter(
    (cell) => !CORNER_CELLS.includes(cell),
  )
  const instances = Array.from({ length: STAMP_COUNT * 2 }, (_, i) => Math.floor(i / 2))

  for (let attempt = 0; attempt < 20; attempt++) {
    const shuffled = shuffle(rng, instances)
    rng = shuffled.rng
    const cells: (StampId | null)[] = new Array<StampId | null>(CELL_COUNT).fill(null)
    free.forEach((cell, i) => (cells[cell] = shuffled.value[i] ?? null))

    let cost = totalCost(cells)
    let temperature = 2
    for (let step = 0; step < maxSteps && cost > 0; step++) {
      let i: number
      let j: number
      ;[i, rng] = draw(rng, free.length)
      ;[j, rng] = draw(rng, free.length)
      const a = free[i]
      const b = free[j]
      if (a === undefined || b === undefined) continue
      if (cells[a] === cells[b]) continue
      // Custo das casas afetadas antes e depois da troca (as duas casas, as vizinhas e as gêmeas).
      const affected = new Set<CellIndex>([a, b, ...(neighbors[a] ?? []), ...(neighbors[b] ?? [])])
      for (let c = 0; c < CELL_COUNT; c++) {
        if (cells[c] === cells[a] || cells[c] === cells[b]) affected.add(c)
      }
      const before = [...affected].reduce((sum, c) => sum + cellCost(cells, c), 0)
      ;[cells[a], cells[b]] = [cells[b] ?? null, cells[a] ?? null]
      const after = [...affected].reduce((sum, c) => sum + cellCost(cells, c), 0)
      const delta = after - before
      let accept = delta <= 0
      if (!accept) {
        let roll: number
        ;[roll, rng] = draw(rng, 1_000_000)
        accept = roll / 1_000_000 < Math.exp(-delta / temperature)
      }
      if (accept) cost += delta
      else [cells[a], cells[b]] = [cells[b] ?? null, cells[a] ?? null]
      temperature = Math.max(0.05, temperature * 0.9995)
    }
    if (cost === 0) return { id: options.id, seed: options.seed, cells }
  }
  throw new Error(`Não foi possível gerar o tapete com a semente ${String(options.seed)}.`)
}

/** JSON do tapete com uma linha do tapete por linha do arquivo (fácil de revisar). */
export function formatRugJson(rug: RugLayout): string {
  const rows: string[] = []
  for (let row = 0; row < 10; row++) {
    const values = rug.cells
      .slice(row * 10, row * 10 + 10)
      .map((v) => (v === null ? 'null' : String(v)))
    rows.push(`    ${values.join(', ')}`)
  }
  return `{\n  "id": ${JSON.stringify(rug.id)},\n  "seed": ${String(rug.seed)},\n  "cells": [\n${rows.join(',\n')}\n  ]\n}\n`
}
