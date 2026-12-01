import { describe, expect, it } from 'vitest'
import { allPatchIds, patchKind, totalPatches } from '../src/index.ts'
import { RULES } from './fixtures.ts'

const counts = RULES.patchCounts

describe('retalhos', () => {
  it('são 104 com os valores iniciais', () => {
    expect(totalPatches(counts)).toBe(104)
    expect(allPatchIds(counts)).toHaveLength(104)
  })

  it('segue a ordem estampas, Agulhas, Tesouras', () => {
    expect(patchKind(0, counts)).toEqual({ kind: 'stamp', stamp: 0 })
    expect(patchKind(1, counts)).toEqual({ kind: 'stamp', stamp: 0 })
    expect(patchKind(95, counts)).toEqual({ kind: 'stamp', stamp: 47 })
    expect(patchKind(96, counts)).toEqual({ kind: 'needle' })
    expect(patchKind(99, counts)).toEqual({ kind: 'needle' })
    expect(patchKind(100, counts)).toEqual({ kind: 'scissors' })
    expect(patchKind(103, counts)).toEqual({ kind: 'scissors' })
  })

  it.each([104, -1, 1.5, Number.NaN])('recusa o id %s', (id) => {
    expect(patchKind(id, counts)).toBeNull()
  })

  it('deriva os ids dos dados (outras quantidades de especiais)', () => {
    const other = { stampCopies: 2, needles: 2, scissors: 6 }
    expect(totalPatches(other)).toBe(104)
    expect(patchKind(97, other)).toEqual({ kind: 'needle' })
    expect(patchKind(98, other)).toEqual({ kind: 'scissors' })
  })

  it('cada estampa tem o número de cópias dos dados', () => {
    const perStamp = new Map<number, number>()
    for (const id of allPatchIds(counts)) {
      const kind = patchKind(id, counts)
      if (kind?.kind === 'stamp') perStamp.set(kind.stamp, (perStamp.get(kind.stamp) ?? 0) + 1)
    }
    expect(perStamp.size).toBe(48)
    expect([...perStamp.values()].every((n) => n === 2)).toBe(true)
  })
})
