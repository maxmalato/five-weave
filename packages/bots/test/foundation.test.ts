import { describe, expect, it } from 'vitest'
import { BOTS_PACKAGE } from '../src/index.ts'

describe('bots (fundação)', () => {
  it('exporta o nome do pacote', () => {
    expect(BOTS_PACKAGE).toBe('@five-weave/bots')
  })
})
