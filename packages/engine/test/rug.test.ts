import { describe, expect, it } from 'vitest'
import {
  HUES,
  STAMP_COUNT,
  SYMBOLS,
  cellsOfStamp,
  hueOf,
  isTassel,
  stampId,
  stampOfCell,
  symbolOf,
  validateRugLayout,
  type RugLayout,
} from '../src/index.ts'
import { RUG } from './fixtures.ts'

describe('estampas', () => {
  it('StampId = symbolIndex * 4 + hueIndex, ida e volta', () => {
    for (const symbol of SYMBOLS) {
      for (const hue of HUES) {
        const stamp = stampId(symbol, hue)
        expect(symbolOf(stamp)).toBe(symbol)
        expect(hueOf(stamp)).toBe(hue)
      }
    }
    expect(stampId('circle', 'red')).toBe(0)
    expect(stampId('heart', 'green')).toBe(STAMP_COUNT - 1)
  })
})

describe('tapete de teste', () => {
  it('cumpre as restrições duras', () => {
    expect(validateRugLayout(RUG)).toEqual([])
  })

  it('tem Borlas só nos cantos e cada estampa em 2 casas', () => {
    expect([0, 9, 90, 99].every((cell) => isTassel(RUG, cell))).toBe(true)
    for (let stamp = 0; stamp < STAMP_COUNT; stamp++) {
      const cells = cellsOfStamp(RUG, stamp)
      expect(cells).toHaveLength(2)
      for (const cell of cells) expect(stampOfCell(RUG, cell)).toBe(stamp)
    }
  })
})

describe('validateRugLayout', () => {
  const withCells = (change: (cells: (number | null)[]) => void): RugLayout => {
    const cells = [...RUG.cells]
    change(cells)
    return { ...RUG, cells }
  }
  const codes = (rug: RugLayout) => validateRugLayout(rug).map((issue) => issue.code)

  it('acusa tamanho errado', () => {
    expect(codes({ ...RUG, cells: RUG.cells.slice(0, 99) })).toEqual(['wrong-length'])
  })

  it('acusa canto sem Borla e Borla fora do canto', () => {
    expect(codes(withCells((c) => ([c[0], c[1]] = [c[1] ?? null, null])))).toEqual(
      expect.arrayContaining(['corner-not-tassel', 'tassel-not-corner']),
    )
  })

  it('acusa estampa inválida e contagem errada', () => {
    expect(codes(withCells((c) => (c[1] = 48)))).toEqual(
      expect.arrayContaining(['invalid-stamp', 'stamp-count']),
    )
  })

  it('acusa gêmeas perto demais e vizinhas com o mesmo símbolo', () => {
    // Troca o conteúdo de duas casas para aproximar as gêmeas de uma estampa.
    const [a, b] = cellsOfStamp(RUG, 0)
    if (a === undefined || b === undefined) throw new Error('fixture inválida')
    const neighbor = a % 10 < 9 ? a + 1 : a - 1
    const rug = withCells((c) => ([c[b], c[neighbor]] = [c[neighbor] ?? null, c[b] ?? null]))
    expect(codes(rug)).toContain('stamp-too-close')
    expect(codes(rug)).toContain('neighbor-same-symbol')
  })
})
