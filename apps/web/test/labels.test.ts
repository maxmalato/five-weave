import { format, messages, type MessageKey } from '@five-weave/content'
import { describe, expect, it } from 'vitest'
import { lastActionText, patchLabel, seatName } from '../src/lib/labels.ts'
import { REGIONS, regionCells } from '../src/lib/phone/regions.ts'

const counts = { stampCopies: 2, needles: 4, scissors: 4 }
const t = (key: MessageKey, params?: Readonly<Record<string, string | number>>) =>
  format(messages['pt-BR'][key], params)
const seats = [
  { id: 's1', team: 'plum' as const, kind: 'human' as const, nickname: 'Ana' },
  { id: 's2', team: 'ivory' as const, kind: 'bot' as const, nickname: 'Bot Pardal' },
]

describe('rótulos', () => {
  it('nome do retalho', () => {
    expect(patchLabel(0, counts, 'pt-BR', t)).toBe('Círculo Vermelho')
    expect(patchLabel(96, counts, 'pt-BR', t)).toBe('Agulha')
    expect(patchLabel(100, counts, 'pt-BR', t)).toBe('Tesoura')
    expect(patchLabel(999, counts, 'pt-BR', t)).toBe('?')
  })

  it('nome do assento', () => {
    expect(seatName(seats, 's2')).toBe('Bot Pardal')
    expect(seatName(seats, 's9')).toBe('s9')
  })

  it('texto da última jogada', () => {
    expect(
      lastActionText(
        { kind: 'placed', seat: 's1', team: 'plum', cell: 44 },
        seats,
        counts,
        'pt-BR',
        t,
      ),
    ).toBe('Ana pôs um botão Ameixa em E5')
    expect(
      lastActionText(
        { kind: 'cut', seat: 's1', victim: 'ivory', cell: 0 },
        seats,
        counts,
        'pt-BR',
        t,
      ),
    ).toBe('Ana cortou um botão Marfim em A1')
    expect(
      lastActionText({ kind: 'swapped', seat: 's2', patchId: 96 }, seats, counts, 'pt-BR', t),
    ).toBe('Bot Pardal trocou Agulha (sem casa)')
    expect(lastActionText({ kind: 'skipped', seat: 's2' }, seats, counts, 'pt-BR', t)).toBe(
      'Bot Pardal não tinha jogada e passou a vez',
    )
  })
})

describe('as 4 partes do tapete (Agulha e Tesoura)', () => {
  it('cobrem as 100 casas, 25 em cada parte, sem repetir', () => {
    const all = REGIONS.flatMap(regionCells)
    expect(all).toHaveLength(100)
    expect(new Set(all).size).toBe(100)
    for (const region of REGIONS) expect(regionCells(region)).toHaveLength(25)
  })

  it('em cima, à direita começa em F1', () => {
    const topRight = REGIONS.find((r) => r.id === 'tr')
    expect(topRight && regionCells(topRight)[0]).toBe(5)
  })
})
