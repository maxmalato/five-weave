import fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { createRng, nextInt, nextUint32, shuffle } from '../src/index.ts'

describe('PRNG com semente', () => {
  it('é determinístico: mesma semente, mesma sequência', () => {
    fc.assert(
      fc.property(fc.integer(), (seed) => {
        let a = createRng(seed)
        let b = createRng(seed)
        for (let i = 0; i < 20; i++) {
          const x = nextUint32(a)
          const y = nextUint32(b)
          if (x.value !== y.value) return false
          a = x.rng
          b = y.rng
        }
        return true
      }),
    )
  })

  it('sementes diferentes geram sequências diferentes', () => {
    expect(nextUint32(createRng(1)).value).not.toBe(nextUint32(createRng(2)).value)
  })

  it('não muta o estado recebido', () => {
    const rng = Object.freeze(createRng(42))
    const copy = { ...rng }
    nextUint32(rng)
    nextInt(rng, 10)
    shuffle(rng, [1, 2, 3])
    expect(rng).toEqual(copy)
  })

  it('recusa semente que não é inteira', () => {
    expect(() => createRng(1.5)).toThrow(RangeError)
  })

  it('nextInt fica no intervalo', () => {
    fc.assert(
      fc.property(fc.integer(), fc.integer({ min: 1, max: 1000 }), (seed, max) => {
        const { value } = nextInt(createRng(seed), max)
        return Number.isInteger(value) && value >= 0 && value < max
      }),
    )
  })

  it('nextInt é aproximadamente uniforme', () => {
    const counts = new Array<number>(6).fill(0)
    let rng = createRng(7)
    for (let i = 0; i < 60_000; i++) {
      const drawn = nextInt(rng, 6)
      rng = drawn.rng
      counts[drawn.value] = (counts[drawn.value] ?? 0) + 1
    }
    for (const count of counts) expect(Math.abs(count - 10_000)).toBeLessThan(400)
  })

  it('shuffle devolve uma permutação e não muda a lista original', () => {
    fc.assert(
      fc.property(fc.integer(), fc.array(fc.integer(), { maxLength: 50 }), (seed, items) => {
        const original = [...items]
        const { value } = shuffle(createRng(seed), items)
        expect(items).toEqual(original)
        expect([...value].sort((a, b) => a - b)).toEqual([...items].sort((a, b) => a - b))
      }),
    )
  })
})
