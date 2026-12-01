import { describe, expect, it } from 'vitest'
import { CELL_COUNT, cellAt, chebyshev, coordOf, isCorner, parseCoord } from '../src/index.ts'

describe('coordenadas', () => {
  it.each([
    [0, 'A1'],
    [9, 'J1'],
    [22, 'C3'],
    [33, 'D4'],
    [90, 'A10'],
    [99, 'J10'],
  ])('casa %i ↔ %s', (cell, coord) => {
    expect(coordOf(cell)).toBe(coord)
    expect(parseCoord(coord)).toBe(cell)
  })

  it('ida e volta em todas as casas', () => {
    for (let cell = 0; cell < CELL_COUNT; cell++) expect(parseCoord(coordOf(cell))).toBe(cell)
  })

  it('aceita minúsculas e espaços', () => {
    expect(parseCoord(' c4 ')).toBe(32)
  })

  it.each(['', 'K1', 'A0', 'A11', 'AA1', '1A', 'C04', 'C4x'])('recusa "%s"', (text) => {
    expect(parseCoord(text)).toBeNull()
  })

  it('recusa índices fora do tapete', () => {
    expect(() => coordOf(100)).toThrow(RangeError)
    expect(() => coordOf(-1)).toThrow(RangeError)
    expect(() => coordOf(1.5)).toThrow(RangeError)
    expect(cellAt(10, 0)).toBeNull()
    expect(cellAt(0, -1)).toBeNull()
  })

  it('identifica os 4 cantos', () => {
    expect([0, 9, 90, 99].every(isCorner)).toBe(true)
    expect(isCorner(1)).toBe(false)
  })

  it('mede a distância de Chebyshev', () => {
    expect(chebyshev(0, 11)).toBe(1)
    expect(chebyshev(0, 33)).toBe(3)
    expect(chebyshev(0, 99)).toBe(9)
  })
})
