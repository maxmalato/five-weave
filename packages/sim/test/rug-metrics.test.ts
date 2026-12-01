import { getRug } from '@five-weave/content'
import { validateRugLayout } from '@five-weave/engine'
import { describe, expect, it } from 'vitest'
import { generateRug } from '../src/index.ts'
import { RUG_WINDOWS, quadrantOf, rugCost, rugMetrics } from '../src/rug-metrics.ts'

describe('métricas do tapete', () => {
  it('192 janelas de 5 e quadrantes 0 a 3', () => {
    expect(RUG_WINDOWS).toHaveLength(192)
    expect([0, 9, 90, 99, 44, 55].map(quadrantOf)).toEqual([0, 1, 2, 3, 0, 3])
  })

  it('o rug-1 cumpre as restrições duras e todas as metas suaves (regras, 3.3)', () => {
    const rug = getRug('rug-1')
    if (rug === undefined) throw new Error('rug-1 ausente')
    expect(validateRugLayout(rug)).toEqual([])
    expect(rugMetrics(rug.cells)).toEqual({
      closePairs: 0,
      neighborSymbolPairs: 0,
      windowsSymbolExcess: 0,
      windowsHueExcess: 0,
      sameQuadrantPairs: 0,
      quadrantMixDeviation: 0,
    })
  })

  it('o modo completo do gerador mantém as restrições duras e melhora as suaves', () => {
    const hard = generateRug({ id: 'rug-x', seed: 3, mode: 'hard' })
    const full = generateRug({ id: 'rug-x', seed: 3, mode: 'full', softSteps: 3_000 })
    expect(validateRugLayout(full)).toEqual([])
    expect(rugCost(full.cells, true)).toBeLessThan(rugCost(hard.cells, true))
  }, 30_000)
})
