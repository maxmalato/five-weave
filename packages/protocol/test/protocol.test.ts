import { describe, expect, it } from 'vitest'
import { PROTOCOL_VERSION, parseAction, parseTeam } from '../src/index.ts'

describe('protocolo', () => {
  it('tem versão', () => {
    expect(PROTOCOL_VERSION).toBe(1)
  })

  it('aceita as 4 ações no formato certo', () => {
    expect(parseAction({ type: 'swap', patchId: 3 })).toEqual({ type: 'swap', patchId: 3 })
    expect(parseAction({ type: 'play-stamp', patchId: 0, cell: 99 })).toEqual({
      type: 'play-stamp',
      patchId: 0,
      cell: 99,
    })
    expect(parseAction({ type: 'play-needle', patchId: 100, cell: 0 })).not.toBeNull()
    expect(parseAction({ type: 'cut', patchId: 101, cell: 45 })).not.toBeNull()
  })

  it.each([
    null,
    'swap',
    { type: 'swap' },
    { type: 'swap', patchId: -1 },
    { type: 'swap', patchId: 1.5 },
    { type: 'play-stamp', patchId: 1, cell: 100 },
    { type: 'play-stamp', patchId: 1, cell: 4, extra: true },
    { type: 'win', patchId: 1 },
  ])('recusa a ação inválida %j', (raw) => {
    expect(parseAction(raw)).toBeNull()
  })

  it('aceita só as 3 linhas', () => {
    expect(parseTeam('plum')).toBe('plum')
    expect(parseTeam('graphite')).toBe('graphite')
    expect(parseTeam('red')).toBeNull()
    expect(parseTeam(1)).toBeNull()
  })
})
