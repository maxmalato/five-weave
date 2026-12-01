import fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { cellsOfStamp, createRng, stampOfCell, viewFor, type GameState } from '@five-weave/engine'
import { WINDOWS, WINDOWS_OF_CELL, botMove, type BotPolicy } from '../src/index.ts'
import { DATA, RUG, board, botGame, c, start, withState } from './helpers.ts'

const NEEDLE = 96
const SCISSORS = 100
const patchFor = (coord: string) => (stampOfCell(RUG, c(coord)) ?? -1) * 2

function decide(state: GameState, policy: BotPolicy = 'ideal', seed = 1) {
  return botMove(viewFor(state, state.current), policy, {
    rug: RUG,
    data: DATA,
    rng: createRng(seed),
  }).action
}

/** Partida 1-1-1 com a vez de s1 (Ameixa), mão e tapete montados; s2 Marfim, s3 Grafite. */
function scene(changes: Parameters<typeof withState>[1]): GameState {
  return withState(start([1, 1, 1], 1, 'plum'), { bag: [10, 11, 12], basket: [], ...changes })
}

describe('janelas', () => {
  it('192 janelas de 5 casas; cada casa está em 3 a 20 janelas', () => {
    expect(WINDOWS).toHaveLength(192)
    const counts = WINDOWS_OF_CELL.map((list) => list.length)
    expect(Math.min(...counts)).toBe(3)
    expect(Math.max(...counts)).toBe(20)
  })
})

describe('botMove', () => {
  it.each(['ideal', 'casual', 'random'] as const)(
    '%s: toda ação é aceita pelo motor, em partidas inteiras',
    (policy) => {
      fc.assert(
        fc.property(
          fc.tuple(
            fc.integer({ min: 1, max: 4 }),
            fc.integer({ min: 1, max: 4 }),
            fc.integer({ min: 1, max: 4 }),
          ),
          fc.integer({ min: 0, max: 1e6 }),
          (sizes, seed) => {
            const { final } = botGame(sizes, policy, seed)
            expect(final.status).toBe('finished')
          },
        ),
        { numRuns: 8 },
      )
    },
  )

  it('é determinístico: mesma visão e mesmo PRNG, mesma decisão', () => {
    const state = start([2, 2, 1], 7)
    for (const policy of ['ideal', 'casual', 'random'] as const) {
      expect(decide(state, policy, 3)).toEqual(decide(state, policy, 3))
    }
  })

  it('só usa a visão do próprio assento: mãos alheias e ordem do saco não mudam a decisão', () => {
    const state = start([2, 2, 1], 7)
    const me = state.current
    const others = Object.keys(state.hands).filter((seat) => seat !== me)
    // Troca o conteúdo das mãos alheias e a ordem do saco (mesmas quantidades).
    const pool = [...state.bag, ...others.flatMap((seat) => state.hands[seat] ?? [])].reverse()
    const hands = { ...state.hands }
    for (const seat of others) hands[seat] = pool.splice(0, state.hands[seat]?.length ?? 0)
    const changed = withState(state, { hands, bag: pool })
    expect(viewFor(changed, me)).toEqual(viewFor(state, me))
    for (const policy of ['ideal', 'casual', 'random'] as const) {
      expect(decide(changed, policy, 5)).toEqual(decide(state, policy, 5))
    }
  })

  it('o ideal fecha a costura quando pode', () => {
    const state = scene({
      buttons: board({ plum: ['C3', 'D3', 'E3', 'F3'] }),
      hands: { s1: [NEEDLE, patchFor('G3'), patchFor('J8')], s2: [], s3: [] },
    })
    expect(decide(state)).toEqual({ type: 'play-stamp', patchId: patchFor('G3'), cell: c('G3') })
  })

  it('o ideal bloqueia a costura iminente de outra linha', () => {
    const state = scene({
      buttons: board({ ivory: ['C5', 'D5', 'E5', 'F5'], plum: ['B5'] }),
      hands: { s1: [patchFor('G5'), patchFor('J9')], s2: [], s3: [] },
    })
    expect(decide(state)).toEqual({ type: 'play-stamp', patchId: patchFor('G5'), cell: c('G5') })
  })

  it('o ideal corta o botão que completaria a costura de outra linha', () => {
    // Marfim tem 4 em fila e as duas pontas estão bloqueadas por mais nada: só a Tesoura
    // resolve, cortando um dos 4.
    const state = scene({
      buttons: board({ ivory: ['C7', 'D7', 'E7', 'F7'], plum: ['B7'] }),
      hands: { s1: [SCISSORS, patchFor('J2')], s2: [], s3: [] },
    })
    const action = decide(state)
    expect(action.type === 'cut' || (action.type === 'play-stamp' && action.cell === c('G7'))).toBe(
      true,
    )
    if (action.type === 'cut') expect(['C7', 'D7', 'E7', 'F7'].map(c)).toContain(action.cell)
  })

  it('troca o retalho sem casa antes de jogar, preferindo estampa', () => {
    const [a, b] = cellsOfStamp(RUG, 0) as [number, number]
    const buttons = new Array<'ivory' | null>(100).fill(null)
    buttons[a] = 'ivory'
    buttons[b] = 'ivory'
    const state = scene({ buttons, hands: { s1: [SCISSORS + 1, 0, NEEDLE], s2: [], s3: [] } })
    for (const policy of ['ideal', 'casual', 'random'] as const) {
      expect(decide(state, policy)).toEqual({ type: 'swap', patchId: 0 })
    }
  })

  it('o ideal guarda a Agulha quando o ganho é baixo', () => {
    const state = scene({ hands: { s1: [NEEDLE, patchFor('E5')], s2: [], s3: [] } })
    expect(decide(state).type).toBe('play-stamp')
  })

  it('recusa tapete que não é o da partida', () => {
    const state = start()
    expect(() =>
      botMove(viewFor(state, state.current), 'ideal', {
        rug: { ...RUG, id: 'rug-outro' },
        data: DATA,
        rng: createRng(1),
      }),
    ).toThrow('O tapete não é o da partida.')
  })
})
