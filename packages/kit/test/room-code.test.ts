import { describe, expect, it } from 'vitest'
import { ROOM_CODE_ALPHABET, ROOM_CODE_LENGTH } from '../src/index.ts'

describe('código da sala', () => {
  it('tem sempre 6 caracteres', () => {
    expect(ROOM_CODE_LENGTH).toBe(6)
  })

  it('usa 31 caracteres distintos, só maiúsculas e algarismos', () => {
    expect(ROOM_CODE_ALPHABET).toHaveLength(31)
    expect(new Set(ROOM_CODE_ALPHABET).size).toBe(31)
    expect(ROOM_CODE_ALPHABET).toMatch(/^[A-Z2-9]+$/)
  })

  it.each(['0', 'O', '1', 'I', 'L'])('não usa o caractere ambíguo %s', (char) => {
    expect(ROOM_CODE_ALPHABET).not.toContain(char)
  })
})
