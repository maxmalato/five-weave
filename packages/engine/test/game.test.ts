import { describe, expect, it } from 'vitest'
import {
  actorsOf,
  upcomingTurns,
  allPatchIds,
  cellsOfStamp,
  newGame,
  playableCells,
  stampOfCell,
  transition,
  type Action,
  type GameEvent,
  type GameState,
  type TransitionResult,
} from '../src/index.ts'
import type { GameConfig } from '../src/index.ts'
import { RUG, RULES } from './fixtures.ts'
import { NEEDLE, SCISSORS, board, c, makeSeats, stampPatch, start, withState } from './helpers.ts'

const DATA = { rules: RULES, rug: RUG }
const types = (events: readonly GameEvent[]) => events.map((e) => e.type)

function ok(result: TransitionResult): { state: GameState; events: readonly GameEvent[] } {
  if (!result.ok) throw new Error(`transição recusada: ${result.reason}`)
  return result
}

/** PatchId de estampa para a casa (1ª cópia). */
const patchFor = (coord: string) => stampPatch(stampOfCell(RUG, c(coord)) ?? -1)

/** Estado de 4 assentos (s1/s4 Ameixa, s2 Marfim, s3 Grafite), vez de s1, mão e saco montados. */
function scene(changes: Partial<Parameters<typeof withState>[1]> = {}): GameState {
  // [2, 1, 1]: s1 Ameixa, s2 Marfim, s3 Grafite, s4 Ameixa; começa a Ameixa (s1).
  const base = start([2, 1, 1], 1, 'plum')
  return withState(base, {
    handSizes: { s1: 3, s2: 3, s3: 3, s4: 3 },
    hands: { s1: [], s2: [], s3: [], s4: [] },
    bag: [],
    basket: [],
    ...changes,
  })
}

describe('newGame', () => {
  it('distribui as mãos, deixa o resto no saco e conserva os 104 retalhos', () => {
    const state = start([2, 1, 1], 7)
    for (const seat of ['s1', 's2', 's3', 's4']) expect(state.hands[seat]).toHaveLength(6)
    expect(state.bag).toHaveLength(104 - 24)
    const all = [...state.bag, ...state.basket, ...Object.values(state.hands).flat()]
    expect(all.sort((x, y) => x - y)).toEqual(allPatchIds(RULES.patchCounts))
  })

  it('compensa a mão das linhas menores, conforme os dados', () => {
    const rules = { ...RULES, handCompensation: 0.5 }
    const result = newGame({ seats: makeSeats([4, 2, 1]), rugId: RUG.id }, { rules, rug: RUG }, 1)
    if (!result.ok) throw new Error(result.reason)
    // 7 jogadores: mão 4. Retalhos por linha: 16, 8 e 4.
    // Linha de 2: round(0,5 × 8 ÷ 2) = 2 → 6. Linha de 1: round(0,5 × 12 ÷ 1) = 6 → 10.
    const bySeat = (team: string) =>
      result.state.config.seats
        .filter((s) => s.team === team)
        .map((s) => result.state.hands[s.id]?.length)
    expect(bySeat('plum')).toEqual([4, 4, 4, 4])
    expect(bySeat('ivory')).toEqual([6, 6])
    expect(bySeat('graphite')).toEqual([10])
  })

  it('usa os dados para mão, costuras e linhas', () => {
    expect(start([1, 1, 1]).handSizes).toEqual({ s1: 6, s2: 6, s3: 6 })
    expect(Object.values(start([2, 2, 1]).handSizes)).toEqual([5, 5, 5, 5, 5])
    expect(Object.values(start([3, 3, 3]).handSizes).every((n) => n === 4)).toBe(true)
    expect(Object.values(start([4, 4, 4]).handSizes).every((n) => n === 3)).toBe(true)
    expect(start([1, 1, 1]).seamsToWin).toBe(1)
    expect(start([1, 1, 1]).teams).toEqual(['plum', 'ivory', 'graphite'])
  })

  it('é determinístico: mesma semente, mesmo estado', () => {
    expect(start([2, 2, 2], 99)).toEqual(start([2, 2, 2], 99))
    expect(start([2, 2, 2], 99).bag).not.toEqual(start([2, 2, 2], 100).bag)
  })

  it('sorteia a LINHA que começa (todas aparecem) e começa pelo 1º assento dela', () => {
    const firsts = new Map<string, number>()
    for (let seed = 0; seed < 300; seed++) {
      const state = start([4, 4, 1], seed)
      firsts.set(state.firstTeam, (firsts.get(state.firstTeam) ?? 0) + 1)
      // O 1º assento de cada linha em makeSeats([4, 4, 1]): s1, s2, s3.
      expect(state.current).toBe({ plum: 's1', ivory: 's2', graphite: 's3' }[state.firstTeam])
    }
    // Chances iguais por linha, mesmo com a Grafite tendo 1 assento e as outras 4.
    for (const count of firsts.values()) expect(count).toBeGreaterThan(70)
    expect(firsts.size).toBe(3)
  })

  it('emite game-started com quem começa', () => {
    const result = newGame({ seats: makeSeats([1, 1, 1]), rugId: RUG.id }, DATA, 3)
    expect(result.ok && result.events).toEqual([
      { type: 'game-started', first: result.ok ? result.state.current : '' },
    ])
  })

  it('na revanche, começa a linha indicada', () => {
    const state = start([2, 2, 1], 5, 'graphite')
    expect(state.firstTeam).toBe('graphite')
    expect(state.current).toBe('s3')
  })

  it.each([
    ['rug-mismatch', { rugId: 'rug-outro' }],
    ['invalid-formation', { seats: makeSeats([2, 2, 1]).filter((s) => s.team !== 'graphite') }],
    [
      'invalid-formation',
      { seats: makeSeats([4, 4, 1]).map((s) => ({ ...s, team: 'plum' as const })) },
    ],
    [
      'invalid-formation',
      {
        seats: [
          ...makeSeats([4, 1, 1]),
          { id: 'x', team: 'plum' as const, kind: 'bot' as const, nickname: 'Fábio' },
        ],
      },
    ],
    ['invalid-seats', { seats: makeSeats([2, 1, 1]).map((s) => ({ ...s, id: 'x' })) }],
    [
      'invalid-seats',
      { seats: makeSeats([1, 1, 1]).map((s, i) => (i === 0 ? { ...s, id: 'table' } : s)) },
    ],
    [
      'invalid-seats',
      { seats: makeSeats([1, 1, 1]).map((s, i) => (i === 0 ? { ...s, id: '' } : s)) },
    ],
    ['invalid-seats', { firstTeam: 'gold' }],
  ])('recusa com %s', (reason, changes) => {
    const config = { seats: makeSeats([2, 1, 1]), rugId: RUG.id, ...changes } as GameConfig
    expect(newGame(config, DATA, 1)).toEqual({ ok: false, reason })
  })

  it('recusa tapete inválido', () => {
    const rug = { ...RUG, cells: RUG.cells.map((v, i) => (i === 1 ? null : v)) }
    const config = { seats: makeSeats([1, 1, 1]), rugId: RUG.id }
    expect(newGame(config, { rules: RULES, rug }, 1)).toEqual({ ok: false, reason: 'invalid-rug' })
  })

  it('recusa quando os retalhos não bastam para as mãos', () => {
    const rules = { ...RULES, patchCounts: { stampCopies: 0, needles: 2, scissors: 2 } }
    const config = { seats: makeSeats([2, 1, 1]), rugId: RUG.id }
    expect(newGame(config, { rules, rug: RUG }, 1)).toEqual({
      ok: false,
      reason: 'not-enough-patches',
    })
  })
})

describe('vez por linha (regras, seção 4)', () => {
  it('upcomingTurns: próximas vezes até cada assento aparecer uma vez', () => {
    // 2-2-1, começa a Ameixa: s1 joga; depois s2 (Marfim), s3 (Grafite), s4 (Ameixa), s5 (Marfim).
    expect(upcomingTurns(start([2, 2, 1], 1, 'plum'))).toEqual(['s2', 's3', 's4', 's5'])
    // 4-1-1: até chegar a vez de todos da Ameixa, Marfim e Grafite repetem.
    expect(upcomingTurns(start([4, 1, 1], 1, 'plum'))).toEqual([
      's2',
      's3',
      's4',
      's2',
      's3',
      's5',
      's2',
      's3',
      's6',
    ])
  })

  /**
   * Cada assento joga uma Agulha por vez, em casas espalhadas (sem formar 5 em fila), e a mão
   * volta a ter uma Agulha depois da jogada. Devolve quem jogou, em ordem.
   */
  function playOrder(sizes: Parameters<typeof start>[0], turns: number): string[] {
    const base = start(sizes, 1, 'plum')
    const ids = base.config.seats.map((x) => x.id)
    let state = withState(base, {
      handSizes: Object.fromEntries(ids.map((id) => [id, 1])),
      hands: Object.fromEntries(ids.map((id) => [id, [NEEDLE]])),
      bag: Array.from({ length: 90 }, (_, k) => k),
      basket: [],
    })
    const spread = Array.from({ length: 100 }, (_, k) => k).filter(
      (k) => (Math.floor(k / 10) + (k % 10) * 3) % 5 === 0 && ![0, 9, 90, 99].includes(k),
    )
    const order: string[] = []
    for (let t = 0; t < turns; t++) {
      const seat = state.current
      order.push(seat)
      const cell = spread.find((k) => state.buttons[k] === null) ?? -1
      state = ok(transition(state, { type: 'play-needle', patchId: NEEDLE, cell }, { seat })).state
      state = withState(state, { hands: { ...state.hands, [seat]: [NEEDLE] } })
    }
    return order
  }

  it('2-2-1: cada linha joga 1 vez por rodada; quem está sozinho joga todas', () => {
    // s1 Ameixa, s2 Marfim, s3 Grafite, s4 Ameixa, s5 Marfim.
    expect(playOrder([2, 2, 1], 9)).toEqual(['s1', 's2', 's3', 's4', 's5', 's3', 's1', 's2', 's3'])
  })

  it('4-1-1: a linha de 4 reveza os 4; as outras jogam em todas as rodadas', () => {
    // s1 Ameixa, s2 Marfim, s3 Grafite, s4 Ameixa, s5 Ameixa, s6 Ameixa.
    expect(playOrder([4, 1, 1], 12)).toEqual([
      's1',
      's2',
      's3',
      's4',
      's2',
      's3',
      's5',
      's2',
      's3',
      's6',
      's2',
      's3',
    ])
  })

  it('1-1-1: rodízio simples', () => {
    expect(playOrder([1, 1, 1], 6)).toEqual(['s1', 's2', 's3', 's1', 's2', 's3'])
  })
})

describe('transition: recusas', () => {
  const state = scene({ hands: { s1: [stampPatch(0), NEEDLE, SCISSORS], s2: [], s3: [], s4: [] } })
  const [a] = cellsOfStamp(RUG, 0) as [number]
  const reasonOf = (action: Action, seat = 's1', from = state) => {
    const result = transition(from, action, { seat })
    return result.ok ? 'ok' : result.reason
  }

  it('game-over', () => {
    const over = withState(state, { status: 'finished', result: { kind: 'draw' } })
    expect(reasonOf({ type: 'play-stamp', patchId: stampPatch(0), cell: a }, 's1', over)).toBe(
      'game-over',
    )
  })

  it('not-your-turn', () => {
    expect(reasonOf({ type: 'play-stamp', patchId: stampPatch(0), cell: a }, 's2')).toBe(
      'not-your-turn',
    )
  })

  it('invalid-action', () => {
    expect(reasonOf({ type: 'jump', patchId: 0 } as unknown as Action)).toBe('invalid-action')
    expect(reasonOf({ type: 'play-stamp', patchId: 0.5, cell: a })).toBe('invalid-action')
    expect(reasonOf({ type: 'cut', patchId: SCISSORS } as unknown as Action)).toBe('invalid-action')
    expect(reasonOf(null as unknown as Action)).toBe('invalid-action')
  })

  it('patch-not-in-hand', () => {
    expect(reasonOf({ type: 'play-stamp', patchId: stampPatch(1), cell: a })).toBe(
      'patch-not-in-hand',
    )
  })

  it('wrong-patch-kind', () => {
    expect(reasonOf({ type: 'play-needle', patchId: stampPatch(0), cell: a })).toBe(
      'wrong-patch-kind',
    )
    expect(reasonOf({ type: 'cut', patchId: NEEDLE, cell: a })).toBe('wrong-patch-kind')
    expect(reasonOf({ type: 'play-stamp', patchId: SCISSORS, cell: a })).toBe('wrong-patch-kind')
  })

  it('cell-not-allowed', () => {
    expect(reasonOf({ type: 'play-stamp', patchId: stampPatch(0), cell: c('A1') })).toBe(
      'cell-not-allowed',
    )
    expect(reasonOf({ type: 'play-needle', patchId: NEEDLE, cell: c('J10') })).toBe(
      'cell-not-allowed',
    )
    expect(reasonOf({ type: 'play-needle', patchId: NEEDLE, cell: 100 })).toBe('cell-not-allowed')
    const withButtons = withState(state, { buttons: board({ plum: ['C3'], ivory: ['D3'] }) })
    expect(reasonOf({ type: 'cut', patchId: SCISSORS, cell: c('C3') }, 's1', withButtons)).toBe(
      'cell-not-allowed',
    )
    expect(
      reasonOf({ type: 'play-needle', patchId: NEEDLE, cell: c('D3') }, 's1', withButtons),
    ).toBe('cell-not-allowed')
  })

  it('patch-not-dead, swap-already-used e nothing-to-draw', () => {
    expect(reasonOf({ type: 'swap', patchId: NEEDLE })).toBe('patch-not-dead')
    // A Tesoura sem alvo é "retalho sem casa", mas não há o que comprar.
    expect(reasonOf({ type: 'swap', patchId: SCISSORS })).toBe('nothing-to-draw')
    const swapped = withState(state, { swapped: true, bag: [stampPatch(5)] })
    expect(reasonOf({ type: 'swap', patchId: SCISSORS }, 's1', swapped)).toBe('swap-already-used')
  })
})

describe('transition: jogadas', () => {
  it('play-stamp põe o botão, repõe a mão, joga no cesto e passa a vez', () => {
    const [a] = cellsOfStamp(RUG, 0) as [number]
    const state = scene({
      hands: { s1: [stampPatch(0), NEEDLE, SCISSORS], s2: [stampPatch(3)], s3: [], s4: [] },
      bag: [stampPatch(7), stampPatch(8)],
    })
    const { state: next, events } = ok(
      transition(state, { type: 'play-stamp', patchId: stampPatch(0), cell: a }, { seat: 's1' }),
    )
    expect(next.buttons[a]).toBe('plum')
    expect(next.hands['s1']).toEqual([NEEDLE, SCISSORS, stampPatch(8)])
    expect(next.bag).toEqual([stampPatch(7)])
    expect(next.basket).toEqual([stampPatch(0)])
    expect(next.current).toBe('s2')
    expect(next.turn).toBe(state.turn + 1)
    expect(events).toEqual([
      { type: 'button-placed', seat: 's1', team: 'plum', cell: a, patchId: stampPatch(0) },
      { type: 'hand-refilled', seat: 's1', count: 1 },
      { type: 'turn-passed', next: 's2' },
    ])
    expect(actorsOf(next)).toEqual(['s2'])
  })

  it('play-needle põe o botão em qualquer casa livre', () => {
    const state = scene({ hands: { s1: [NEEDLE], s2: [stampPatch(3)], s3: [], s4: [] } })
    const { state: next } = ok(
      transition(state, { type: 'play-needle', patchId: NEEDLE, cell: c('E5') }, { seat: 's1' }),
    )
    expect(next.buttons[c('E5')]).toBe('plum')
  })

  it('cut corta o botão de outra linha e não põe botão', () => {
    const state = scene({
      hands: { s1: [SCISSORS], s2: [stampPatch(3)], s3: [], s4: [] },
      buttons: board({ ivory: ['E5'] }),
    })
    const { state: next, events } = ok(
      transition(state, { type: 'cut', patchId: SCISSORS, cell: c('E5') }, { seat: 's1' }),
    )
    expect(next.buttons[c('E5')]).toBeNull()
    expect(next.buttons.every((b) => b === null)).toBe(true)
    expect(events[0]).toEqual({
      type: 'button-cut',
      seat: 's1',
      victim: 'ivory',
      cell: c('E5'),
      patchId: SCISSORS,
    })
  })

  it('reposição com saco vazio: embaralha o cesto ANTES de pôr o retalho jogado nele', () => {
    const state = scene({
      hands: { s1: [NEEDLE], s2: [stampPatch(3)], s3: [], s4: [] },
      handSizes: { s1: 1, s2: 1, s3: 1, s4: 1 },
      basket: [stampPatch(9)],
    })
    const { state: next, events } = ok(
      transition(state, { type: 'play-needle', patchId: NEEDLE, cell: c('E5') }, { seat: 's1' }),
    )
    expect(next.hands['s1']).toEqual([stampPatch(9)])
    expect(next.basket).toEqual([NEEDLE])
    expect(next.bag).toEqual([])
    expect(types(events)).toEqual([
      'button-placed',
      'bag-reshuffled',
      'hand-refilled',
      'turn-passed',
    ])
    expect(events[1]).toEqual({ type: 'bag-reshuffled', size: 1 })
  })

  it('sem saco e sem cesto, a mão não é reposta', () => {
    const state = scene({ hands: { s1: [NEEDLE, SCISSORS], s2: [stampPatch(3)], s3: [], s4: [] } })
    const { state: next, events } = ok(
      transition(state, { type: 'play-needle', patchId: NEEDLE, cell: c('E5') }, { seat: 's1' }),
    )
    expect(next.hands['s1']).toEqual([SCISSORS])
    expect(types(events)).not.toContain('hand-refilled')
  })
})

describe('transition: troca de retalho sem casa', () => {
  it('compra primeiro, depois põe o trocado no cesto; o turno não passa', () => {
    const state = scene({
      hands: { s1: [SCISSORS, NEEDLE], s2: [], s3: [], s4: [] },
      bag: [stampPatch(4)],
    })
    const { state: next, events } = ok(
      transition(state, { type: 'swap', patchId: SCISSORS }, { seat: 's1' }),
    )
    expect(next.hands['s1']).toEqual([NEEDLE, stampPatch(4)])
    expect(next.basket).toEqual([SCISSORS])
    expect(next.swapped).toBe(true)
    expect(next.current).toBe('s1')
    expect(events).toEqual([
      { type: 'patch-swapped', seat: 's1', patchId: SCISSORS },
      { type: 'hand-refilled', seat: 's1', count: 1 },
    ])
  })

  it('com saco vazio, embaralha o cesto e o trocado não volta na mesma troca', () => {
    const state = scene({
      hands: { s1: [SCISSORS, NEEDLE], s2: [], s3: [], s4: [] },
      basket: [stampPatch(4)],
    })
    const { state: next, events } = ok(
      transition(state, { type: 'swap', patchId: SCISSORS }, { seat: 's1' }),
    )
    expect(next.hands['s1']).toEqual([NEEDLE, stampPatch(4)])
    expect(next.basket).toEqual([SCISSORS])
    expect(types(events)).toEqual(['bag-reshuffled', 'patch-swapped', 'hand-refilled'])
  })

  it('se depois da troca nada tem casa, o turno é pulado', () => {
    const state = scene({
      hands: { s1: [SCISSORS], s2: [stampPatch(3)], s3: [], s4: [] },
      bag: [SCISSORS + 1],
    })
    const { state: next, events } = ok(
      transition(state, { type: 'swap', patchId: SCISSORS }, { seat: 's1' }),
    )
    expect(types(events)).toEqual(['patch-swapped', 'hand-refilled', 'turn-skipped', 'turn-passed'])
    expect(next.current).toBe('s2')
    expect(next.swapped).toBe(false)
    expect(next.skipped).toEqual(['s1'])
  })
})

describe('transition: pulo e empate', () => {
  it('pula automaticamente quem não tem jogada (mão vazia)', () => {
    const state = scene({ hands: { s1: [NEEDLE, SCISSORS], s2: [], s3: [stampPatch(3)], s4: [] } })
    const { state: next, events } = ok(
      transition(state, { type: 'play-needle', patchId: NEEDLE, cell: c('E5') }, { seat: 's1' }),
    )
    expect(types(events)).toEqual(['button-placed', 'turn-passed', 'turn-skipped', 'turn-passed'])
    expect(next.current).toBe('s3')
    expect(next.skipped).toEqual(['s2'])
  })

  it('se todos os assentos pulam desde a última jogada, a partida empata', () => {
    // s1 joga o último retalho; ninguém mais tem retalho, e o cesto só tem o jogado,
    // mas ninguém tem retalho "sem casa" para trocar (mãos vazias).
    const state = scene({ hands: { s1: [NEEDLE], s2: [], s3: [], s4: [] } })
    const { state: next, events } = ok(
      transition(state, { type: 'play-needle', patchId: NEEDLE, cell: c('E5') }, { seat: 's1' }),
    )
    expect(next.status).toBe('finished')
    expect(next.result).toEqual({ kind: 'draw' })
    expect(events.at(-1)).toEqual({ type: 'game-finished', result: { kind: 'draw' } })
    // Vez por linha com 2-1-1: s2 (Marfim), s3 (Grafite), s4 (Ameixa), s2, s3, s1.
    // Só depois de s1 todos os 4 assentos foram pulados.
    expect(
      events.filter((e) => e.type === 'turn-skipped').map((e) => 'seat' in e && e.seat),
    ).toEqual(['s2', 's3', 's4', 's2', 's3', 's1'])
    expect(actorsOf(next)).toEqual([])
  })
})

describe('transition: costuras e vitória', () => {
  it('com seamsToWin = 2 nos dados, a 1ª costura não vence', () => {
    const state = scene({
      seamsToWin: 2,
      hands: { s1: [patchFor('G3')], s2: [stampPatch(3)], s3: [], s4: [] },
      buttons: board({ plum: ['C3', 'D3', 'E3', 'F3'] }),
    })
    const { state: next, events } = ok(
      transition(
        state,
        { type: 'play-stamp', patchId: patchFor('G3'), cell: c('G3') },
        { seat: 's1' },
      ),
    )
    expect(next.seams).toEqual([{ team: 'plum', cells: ['C3', 'D3', 'E3', 'F3', 'G3'].map(c) }])
    expect(events).toContainEqual({
      type: 'seam-formed',
      team: 'plum',
      cells: ['C3', 'D3', 'E3', 'F3', 'G3'].map(c),
      seams: 1,
    })
    expect(next.status).toBe('playing')
  })

  it('com seamsToWin = 2 nos dados, a 2ª costura vence na hora', () => {
    const first = { team: 'plum' as const, cells: ['C8', 'D8', 'E8', 'F8', 'G8'].map(c) }
    const state = scene({
      hands: { s1: [patchFor('G3')], s2: [stampPatch(3)], s3: [], s4: [] },
      buttons: board({ plum: ['C8', 'D8', 'E8', 'F8', 'G8', 'C3', 'D3', 'E3', 'F3'] }),
      seams: [first],
      seamsToWin: 2,
    })
    const { state: next, events } = ok(
      transition(
        state,
        { type: 'play-stamp', patchId: patchFor('G3'), cell: c('G3') },
        { seat: 's1' },
      ),
    )
    expect(next.status).toBe('finished')
    expect(next.result).toEqual({ kind: 'win', team: 'plum' })
    expect(types(events).slice(-2)).toEqual(['seam-formed', 'game-finished'])
    expect(next.current).toBe('s1')
  })

  it('com seamsToWin = 2, 9 casas completadas pelo meio vencem de uma vez (2 costuras)', () => {
    const state = scene({
      seamsToWin: 2,
      hands: { s1: [patchFor('E3')], s2: [stampPatch(3)], s3: [], s4: [] },
      buttons: board({ plum: ['A3', 'B3', 'C3', 'D3', 'F3', 'G3', 'H3', 'I3'] }),
    })
    const { state: next } = ok(
      transition(
        state,
        { type: 'play-stamp', patchId: patchFor('E3'), cell: c('E3') },
        { seat: 's1' },
      ),
    )
    expect(next.seams).toHaveLength(2)
    expect(next.result).toEqual({ kind: 'win', team: 'plum' })
  })

  it('1 costura vence (valor inicial)', () => {
    const base = start([1, 1, 1], 1, 'plum')
    const state = withState(base, {
      hands: { s1: [patchFor('G3')], s2: [], s3: [] },
      buttons: board({ plum: ['C3', 'D3', 'E3', 'F3'] }),
    })
    const { state: next } = ok(
      transition(
        state,
        { type: 'play-stamp', patchId: patchFor('G3'), cell: c('G3') },
        { seat: 's1' },
      ),
    )
    expect(next.result).toEqual({ kind: 'win', team: 'plum' })
  })

  it('botão travado numa costura não é alvo da Tesoura; o 6º botão é', () => {
    const seam = { team: 'ivory' as const, cells: ['C3', 'D3', 'E3', 'F3', 'G3'].map(c) }
    const state = scene({
      hands: { s1: [SCISSORS], s2: [], s3: [], s4: [] },
      buttons: board({ ivory: ['C3', 'D3', 'E3', 'F3', 'G3', 'H3'] }),
      seams: [seam],
    })
    expect(playableCells(state, 's1', SCISSORS)).toEqual([c('H3')])
    expect(
      transition(state, { type: 'cut', patchId: SCISSORS, cell: c('E3') }, { seat: 's1' }),
    ).toEqual({ ok: false, reason: 'cell-not-allowed' })
  })
})
