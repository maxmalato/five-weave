import { describe, expect, it } from 'vitest'
import { SIM_PACKAGE } from '../src/index.ts'

describe('sim (fundação)', () => {
  it('exporta o nome do pacote', () => {
    expect(SIM_PACKAGE).toBe('@five-weave/sim')
  })
})
