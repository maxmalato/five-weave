import { describe, expect, it } from 'vitest'
import { lockedCells, longestRun, newSeams, type Seam } from '../src/index.ts'
import { RUG } from './fixtures.ts'
import { board, c } from './helpers.ts'

const coords = (seam: Seam) =>
  seam.cells.map((cell) => `${'ABCDEFGHIJ'[cell % 10] ?? ''}${String(Math.floor(cell / 10) + 1)}`)

describe('newSeams', () => {
  it.each([
    ['horizontal', ['B3', 'C3', 'D3', 'E3', 'F3']],
    ['vertical', ['C2', 'C3', 'C4', 'C5', 'C6']],
    ['diagonal ↘', ['C2', 'D3', 'E4', 'F5', 'G6']],
    ['diagonal ↙', ['G2', 'F3', 'E4', 'D5', 'C6']],
  ])('5 botões em fila (%s) fazem 1 costura', (_, line) => {
    for (const last of line) {
      const seams = newSeams(RUG, board({ plum: line }), [], 'plum', c(last))
      expect(seams).toHaveLength(1)
      expect(seams[0]?.team).toBe('plum')
      expect(seams[0] && coords(seams[0])).toEqual(line)
    }
  })

  it('4 botões não fazem costura', () => {
    const line = ['B3', 'C3', 'D3', 'E3']
    expect(newSeams(RUG, board({ plum: line }), [], 'plum', c('E3'))).toEqual([])
  })

  it('botão de outra linha quebra a fila', () => {
    const buttons = board({ plum: ['B3', 'C3', 'E3', 'F3', 'G3'], ivory: ['D3'] })
    expect(newSeams(RUG, buttons, [], 'plum', c('G3'))).toEqual([])
  })

  it('só olha a casa do botão novo e a linha dele', () => {
    const buttons = board({ plum: ['B3', 'C3', 'D3', 'E3', 'F3'] })
    expect(newSeams(RUG, buttons, [], 'ivory', c('F3'))).toEqual([])
  })

  it('a Borla do canto vale como botão da linha', () => {
    const seams = newSeams(RUG, board({ plum: ['B1', 'C1', 'D1', 'E1'] }), [], 'plum', c('E1'))
    expect(seams.map(coords)).toEqual([['A1', 'B1', 'C1', 'D1', 'E1']])
  })

  it('a Borla participa de duas costuras da mesma linha (dividem só ela)', () => {
    const row = { team: 'plum' as const, cells: ['A1', 'B1', 'C1', 'D1', 'E1'].map(c) }
    const buttons = board({ plum: ['B1', 'C1', 'D1', 'E1', 'A2', 'A3', 'A4', 'A5'] })
    const seams = newSeams(RUG, buttons, [row], 'plum', c('A5'))
    expect(seams.map(coords)).toEqual([['A1', 'A2', 'A3', 'A4', 'A5']])
  })

  it('a Borla participa de costuras de linhas diferentes', () => {
    const plumRow = { team: 'plum' as const, cells: ['A1', 'B1', 'C1', 'D1', 'E1'].map(c) }
    const buttons = board({ plum: ['B1', 'C1', 'D1', 'E1'], ivory: ['A2', 'A3', 'A4', 'A5'] })
    expect(newSeams(RUG, buttons, [plumRow], 'ivory', c('A5')).map(coords)).toEqual([
      ['A1', 'A2', 'A3', 'A4', 'A5'],
    ])
  })

  it('na diagonal que passa pela Borla, vale a janela com a Borla (mais perto do topo)', () => {
    const buttons = board({ plum: ['B2', 'C3', 'D4', 'E5', 'F6'] })
    // Se o último botão for F6, só a janela B2–F6 contém F6.
    expect(newSeams(RUG, buttons, [], 'plum', c('F6')).map(coords)).toEqual([
      ['B2', 'C3', 'D4', 'E5', 'F6'],
    ])
    expect(newSeams(RUG, buttons, [], 'plum', c('E5')).map(coords)).toEqual([
      ['A1', 'B2', 'C3', 'D4', 'E5'],
    ])
  })

  it('com 6 em fila, vale a janela mais perto da esquerda', () => {
    const buttons = board({ plum: ['B3', 'C3', 'D3', 'E3', 'F3', 'G3'] })
    expect(newSeams(RUG, buttons, [], 'plum', c('D3')).map(coords)).toEqual([
      ['B3', 'C3', 'D3', 'E3', 'F3'],
    ])
  })

  it('na vertical, vale a janela mais perto do topo', () => {
    const buttons = board({ plum: ['C2', 'C3', 'C4', 'C5', 'C6', 'C7'] })
    expect(newSeams(RUG, buttons, [], 'plum', c('C5')).map(coords)).toEqual([
      ['C2', 'C3', 'C4', 'C5', 'C6'],
    ])
  })

  it('na diagonal ↙, vale a janela mais perto do topo (interpretação registrada)', () => {
    const buttons = board({ plum: ['H2', 'G3', 'F4', 'E5', 'D6', 'C7'] })
    expect(newSeams(RUG, buttons, [], 'plum', c('E5')).map(coords)).toEqual([
      ['H2', 'G3', 'F4', 'E5', 'D6'],
    ])
  })

  it('o 6º botão na mesma fila não cria costura nova e não trava', () => {
    const first = { team: 'plum' as const, cells: ['B3', 'C3', 'D3', 'E3', 'F3'].map(c) }
    const buttons = board({ plum: ['B3', 'C3', 'D3', 'E3', 'F3', 'G3'] })
    expect(newSeams(RUG, buttons, [first], 'plum', c('G3'))).toEqual([])
    expect(lockedCells(RUG, [first]).has(c('G3'))).toBe(false)
  })

  it('9 casas completadas pelo botão do meio fazem 2 costuras', () => {
    const line = ['A3', 'B3', 'C3', 'D3', 'E3', 'F3', 'G3', 'H3', 'I3']
    const seams = newSeams(RUG, board({ plum: line }), [], 'plum', c('E3'))
    expect(seams.map(coords)).toEqual([
      ['A3', 'B3', 'C3', 'D3', 'E3'],
      ['E3', 'F3', 'G3', 'H3', 'I3'],
    ])
  })

  it('9 casas em que a 1ª costura travou as 5 do meio: só 1 (depende da ordem)', () => {
    // A costura C3–G3 já existe; o último botão (A3) só completaria janelas que dividem
    // 3 ou mais casas com ela. Documentado nas regras (seção 6, "Caso raro").
    const middle = { team: 'plum' as const, cells: ['C3', 'D3', 'E3', 'F3', 'G3'].map(c) }
    const line = ['A3', 'B3', 'C3', 'D3', 'E3', 'F3', 'G3', 'H3', 'I3']
    expect(newSeams(RUG, board({ plum: line }), [middle], 'plum', c('A3'))).toEqual([])
    expect(newSeams(RUG, board({ plum: line }), [middle], 'plum', c('I3'))).toEqual([])
  })

  it('10 casas: a costura nova divide no máximo 1 casa com a antiga', () => {
    const old = { team: 'plum' as const, cells: ['A3', 'B3', 'C3', 'D3', 'E3'].map(c) }
    const line = ['A3', 'B3', 'C3', 'D3', 'E3', 'F3', 'G3', 'H3', 'I3', 'J3']
    expect(newSeams(RUG, board({ plum: line }), [old], 'plum', c('J3')).map(coords)).toEqual([
      ['F3', 'G3', 'H3', 'I3', 'J3'],
    ])
    expect(newSeams(RUG, board({ plum: line }), [old], 'plum', c('I3')).map(coords)).toEqual([
      ['E3', 'F3', 'G3', 'H3', 'I3'],
    ])
  })

  it('uma jogada cria costuras em direções diferentes', () => {
    const buttons = board({ plum: ['C5', 'D5', 'E5', 'F5', 'G5', 'E3', 'E4', 'E6', 'E7'] })
    expect(newSeams(RUG, buttons, [], 'plum', c('E5')).map(coords)).toEqual([
      ['C5', 'D5', 'E5', 'F5', 'G5'],
      ['E3', 'E4', 'E5', 'E6', 'E7'],
    ])
  })

  it('costura de outra linha não impede', () => {
    const ivory = { team: 'ivory' as const, cells: ['B3', 'C3', 'D3', 'E3', 'F3'].map(c) }
    const buttons = board({ plum: ['B4', 'C4', 'D4', 'E4', 'F4'] })
    expect(newSeams(RUG, buttons, [ivory], 'plum', c('F4'))).toHaveLength(1)
  })

  it('não cria nada se a casa não tem botão da linha', () => {
    expect(newSeams(RUG, board({}), [], 'plum', c('E5'))).toEqual([])
  })
})

describe('lockedCells', () => {
  it('trava só as casas com botão das costuras (não a Borla)', () => {
    const seam = { team: 'plum' as const, cells: ['A1', 'B1', 'C1', 'D1', 'E1'].map(c) }
    expect([...lockedCells(RUG, [seam])].sort((a, b) => a - b)).toEqual(
      ['B1', 'C1', 'D1', 'E1'].map(c),
    )
  })
})

describe('longestRun', () => {
  it('sem botão, a maior fila é 0 (Borla sozinha não conta)', () => {
    expect(longestRun(RUG, board({}), 'plum')).toBe(0)
  })

  it('conta a maior fila contínua, em qualquer direção', () => {
    expect(longestRun(RUG, board({ plum: ['C3', 'D4', 'E5'] }), 'plum')).toBe(3)
    expect(longestRun(RUG, board({ plum: ['C3', 'D3', 'F3'] }), 'plum')).toBe(2)
  })

  it('a Borla conta como da linha', () => {
    expect(longestRun(RUG, board({ plum: ['B1', 'C1', 'D1'] }), 'plum')).toBe(4)
  })

  it('outra linha interrompe', () => {
    expect(longestRun(RUG, board({ plum: ['C3', 'E3'], ivory: ['D3'] }), 'plum')).toBe(1)
    expect(longestRun(RUG, board({ plum: ['C3', 'E3'], ivory: ['D3'] }), 'ivory')).toBe(1)
  })

  it('6 em fila mostra 6', () => {
    expect(longestRun(RUG, board({ ivory: ['C2', 'C3', 'C4', 'C5', 'C6', 'C7'] }), 'ivory')).toBe(6)
  })
})
