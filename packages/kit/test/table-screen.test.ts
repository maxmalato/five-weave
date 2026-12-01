import { describe, expect, it } from 'vitest'
import { canShowTable } from '../src/index.ts'

describe('canShowTable (spec, seção 11)', () => {
  it.each([
    ['celular em pé', 390, 844, false],
    ['celular deitado', 844, 390, false],
    ['dobrável fechado', 344, 882, false],
    ['dobrável aberto', 673, 841, true],
    ['tablet', 768, 1024, true],
    ['tablet deitado', 1024, 768, true],
    ['notebook', 1280, 720, true],
    ['TV Full HD', 1920, 1080, true],
    ['limite exato', 600, 900, true],
    ['logo abaixo do limite', 599, 900, false],
  ])('%s (%i × %i) → %s', (_, width, height, expected) => {
    expect(canShowTable({ width, height })).toBe(expected)
  })
})
