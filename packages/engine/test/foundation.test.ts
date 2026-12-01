import fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { ENGINE_PACKAGE } from '../src/index.ts'

describe('engine (fundação)', () => {
  it('exporta o nome do pacote', () => {
    expect(ENGINE_PACKAGE).toBe('@five-weave/engine')
  })

  // Confere que o fast-check roda dentro do Vitest. Os testes de propriedade do motor
  // (conservação dos 104 retalhos, replay determinístico etc.) chegam na Etapa 1.
  it('roda teste de propriedade com o fast-check', () => {
    fc.assert(
      fc.property(fc.array(fc.integer()), (values) => {
        const copy = [...values].reverse().reverse()
        return copy.length === values.length && copy.every((value, i) => value === values[i])
      }),
    )
  })
})
