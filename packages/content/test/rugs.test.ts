import { validateRugLayout } from '@five-weave/engine'
import { describe, expect, it } from 'vitest'
import { DEFAULT_RUG_ID, getRug, parseData, rugLayoutSchema, rugs } from '../src/index.ts'

describe('tapetes', () => {
  it('o tapete do jogo (rug-1) cumpre as restrições duras', () => {
    const rug = getRug(DEFAULT_RUG_ID)
    expect(rug?.seed).toBe(20261201)
    expect(rug && validateRugLayout(rug)).toEqual([])
  })

  it('cada tapete fica registrado pelo próprio id', () => {
    for (const [id, rug] of Object.entries(rugs)) expect(rug.id).toBe(id)
    expect(getRug('rug-inexistente')).toBeUndefined()
  })

  it('o schema recusa tapete que quebra as restrições duras', () => {
    const rug = getRug(DEFAULT_RUG_ID)
    if (rug === undefined) throw new Error('tapete ausente')
    const cells = [...rug.cells]
    ;[cells[1], cells[2]] = [cells[2] ?? null, cells[1] ?? null]
    cells[0] = cells[1] ?? null // canto sem Borla e estampa a mais
    expect(() => parseData(rugLayoutSchema, { ...rug, cells }, 'teste')).toThrow(
      /corner-not-tassel/,
    )
  })

  it('o schema recusa id fora do padrão e tamanho errado', () => {
    const rug = getRug(DEFAULT_RUG_ID)
    expect(() => parseData(rugLayoutSchema, { ...rug, id: 'Tapete 1' }, 'teste')).toThrow()
    expect(() =>
      parseData(rugLayoutSchema, { ...rug, cells: rug?.cells.slice(1) }, 'teste'),
    ).toThrow()
  })
})
