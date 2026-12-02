import { format, messages, type MessageKey } from '@five-weave/content'
import type { FiveWeaveRoomView } from '@five-weave/protocol'
import { describe, expect, it } from 'vitest'
import { noticeText, readEvents } from '../src/lib/net/events.ts'
import { lobbySeats } from '../src/lib/net/lobby.ts'

const t = (key: MessageKey, params?: Readonly<Record<string, string | number>>) =>
  format(messages['pt-BR'][key], params)
const names: Record<string, string> = { s1: 'Ana', s2: 'Bruno' }
const nameOf = (seat: string) => names[seat] ?? seat

describe('eventos públicos', () => {
  it('a última jogada vem do último evento de jogada', () => {
    const { last, toasts } = readEvents(
      [
        { type: 'button-placed', seat: 's1', team: 'plum', cell: 12, patchId: 3 },
        { type: 'hand-refilled', seat: 's1', count: 1 },
        { type: 'turn-passed', next: 's2' },
      ],
      null,
      nameOf,
      t,
    )
    expect(last).toEqual({ kind: 'placed', seat: 's1', team: 'plum', cell: 12 })
    expect(toasts).toEqual([])
  })

  it('pulo de vez e saco reabastecido viram avisos; partida nova limpa a última jogada', () => {
    const previous = { kind: 'skipped' as const, seat: 's1' }
    const { last, toasts } = readEvents(
      [
        { type: 'game-started', first: 's2' },
        { type: 'turn-skipped', seat: 's2' },
        { type: 'bag-reshuffled', size: 40 },
      ],
      previous,
      nameOf,
      t,
    )
    expect(last).toEqual({ kind: 'skipped', seat: 's2' })
    expect(toasts).toEqual([
      'Bruno não tinha jogada e passou a vez.',
      'O saco ficou vazio. Os retalhos do cesto foram misturados e voltaram para o saco.',
    ])
  })

  it('avisos da sala com o nome de quem caiu ou voltou', () => {
    expect(noticeText({ type: 'bot-took-over', seat: 's1' }, nameOf, t)).toBe(
      'Ana saiu do jogo. Um bot joga no lugar.',
    )
    expect(noticeText({ type: 'player-returned', seat: 's2' }, nameOf, t)).toBe(
      'Bruno voltou ao jogo.',
    )
    expect(noticeText({ type: 'table-away' }, nameOf, t)).toBe(
      'A mesa saiu do ar. A partida continua.',
    )
    expect(noticeText({ type: 'table-back' }, nameOf, t)).toBe('A mesa voltou.')
    expect(noticeText({ type: 'player-away', seat: 's1' }, nameOf, t)).toBeNull()
  })
})

describe('lobby', () => {
  it('assentos do lobby a partir da visão da sala', () => {
    const room: FiveWeaveRoomView = {
      code: 'ABC234',
      status: 'lobby',
      host: 's1',
      seats: [
        {
          seat: 's1',
          name: 'Ana',
          kind: 'human',
          profile: 'plum',
          presence: 'connected',
          takeoverInMs: null,
        },
        {
          seat: 's2',
          name: 'Bruno',
          kind: 'human',
          profile: 'ivory',
          presence: 'away',
          takeoverInMs: null,
        },
        {
          seat: 's3',
          name: 'Bot Urso',
          kind: 'bot',
          profile: 'graphite',
          presence: 'bot',
          takeoverInMs: null,
        },
      ],
      startProblem: 'someoneAway',
      table: { connected: true },
    }
    expect(lobbySeats(room)).toEqual([
      { id: 's1', team: 'plum', kind: 'human', name: 'Ana', joined: true, host: true, away: false },
      {
        id: 's2',
        team: 'ivory',
        kind: 'human',
        name: 'Bruno',
        joined: true,
        host: false,
        away: true,
      },
      {
        id: 's3',
        team: 'graphite',
        kind: 'bot',
        name: 'Bot Urso',
        joined: true,
        host: false,
        away: false,
      },
    ])
  })
})
