import { validateRugLayout } from '@five-weave/engine'
import { describe, expect, it } from 'vitest'
import { formatRugJson, generateRug } from '../src/index.ts'

describe('gerador de tapete (restrições duras)', () => {
  it.each([1, 2, 3, 20261201])('gera um tapete válido com a semente %i', (seed) => {
    const rug = generateRug({ id: 'rug-x', seed, mode: 'hard' })
    expect(rug.id).toBe('rug-x')
    expect(rug.seed).toBe(seed)
    expect(validateRugLayout(rug)).toEqual([])
  })

  it('é determinístico: mesma semente, mesmo tapete', () => {
    expect(generateRug({ id: 'a', seed: 5, mode: 'hard' }).cells).toEqual(
      generateRug({ id: 'a', seed: 5, mode: 'hard' }).cells,
    )
  })

  it('sementes diferentes geram tapetes diferentes', () => {
    expect(generateRug({ id: 'a', seed: 5, mode: 'hard' }).cells).not.toEqual(
      generateRug({ id: 'a', seed: 6, mode: 'hard' }).cells,
    )
  })

  it('grava um JSON que volta igual', () => {
    const rug = generateRug({ id: 'rug-x', seed: 9, mode: 'hard' })
    expect(JSON.parse(formatRugJson(rug))).toEqual(rug)
  })
})
