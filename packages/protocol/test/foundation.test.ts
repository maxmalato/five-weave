import { describe, expect, it } from 'vitest'
import { PROTOCOL_VERSION } from '../src/index.ts'

describe('protocol (fundação)', () => {
  it('começa na versão 0 (mensagens chegam na Etapa 4)', () => {
    expect(PROTOCOL_VERSION).toBe(0)
  })
})
