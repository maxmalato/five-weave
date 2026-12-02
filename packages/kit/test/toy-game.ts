/**
 * Jogo de brinquedo para testar o kit sem o jogo de verdade (o kit é agnóstico de jogo).
 * Cada assento tem um "segredo" (como uma mão) que só ele vê; a vez passa em ordem; quem
 * soma 10 pontos no total encerra a partida.
 */
import type { GameDefinition, SeatEntry, SeatId } from '../src/index.ts'

export type Team = 'a' | 'b' | 'c'
const TEAMS: readonly Team[] = ['a', 'b', 'c']
const TEAM_MAX = 2

export interface ToyState {
  readonly order: readonly SeatId[]
  readonly turn: number
  readonly total: number
  readonly secrets: Readonly<Record<SeatId, string>>
  readonly seed: number
  readonly games: number
}

export interface ToyAction {
  readonly type: 'add'
  readonly n: number
}
export interface ToyEvent {
  readonly type: 'added'
  readonly seat: SeatId
  readonly n: number
}
export type ToyView =
  | {
      readonly viewer: 'table'
      readonly turn: number
      readonly total: number
      readonly active: SeatId | null
    }
  | {
      readonly viewer: SeatId
      readonly turn: number
      readonly total: number
      readonly active: SeatId | null
      readonly secret: string
    }

const active = (s: ToyState): SeatId | null =>
  s.total >= 10 ? null : (s.order[s.turn % s.order.length] ?? null)

export const toyGame: GameDefinition<ToyState, ToyAction, ToyEvent, ToyView, Team, number> = {
  id: 'toy',
  minSeats: 3,
  maxSeats: 6,
  parseAction: (raw) =>
    typeof raw === 'object' &&
    raw !== null &&
    (raw as { type?: unknown }).type === 'add' &&
    typeof (raw as { n?: unknown }).n === 'number'
      ? { type: 'add', n: (raw as { n: number }).n }
      : null,
  parseProfile: (raw) => (TEAMS.includes(raw as Team) ? (raw as Team) : null),
  freeProfile: (taken) => {
    const counts = TEAMS.map((t) => taken.filter((p) => p === t).length)
    const min = Math.min(...counts)
    if (min >= TEAM_MAX) return null
    return TEAMS[counts.indexOf(min)] ?? null
  },
  hasRoomFor: (taken, profile) => taken.filter((p) => p === profile).length < TEAM_MAX,
  nextProfile: (p) => TEAMS[(TEAMS.indexOf(p) + 1) % TEAMS.length] ?? p,
  validateSeats: (seats: readonly SeatEntry<Team>[]) =>
    TEAMS.every((t) => seats.some((s) => s.profile === t)) ? null : 'emptyTeam',
  newGame: (seats, seed, previous) => ({
    order: seats.map((s) => s.seat),
    turn: 0,
    total: 0,
    secrets: Object.fromEntries(seats.map((s) => [s.seat, `SECRET-${s.seat}-${String(seed)}`])),
    seed,
    games: (previous?.games ?? 0) + 1,
  }),
  transition: (state, action, seat) => {
    if (active(state) !== seat) return { ok: false, reason: 'not-your-turn' }
    if (action.n < 1 || action.n > 3) return { ok: false, reason: 'invalid-action' }
    return {
      ok: true,
      state: { ...state, turn: state.turn + 1, total: state.total + action.n },
      events: [{ type: 'added', seat, n: action.n }],
    }
  },
  activeSeat: active,
  actorsOf: (s) => {
    const a = active(s)
    return a === null ? [] : [a]
  },
  turnKey: (s) => String(s.turn),
  isOver: (s) => s.total >= 10,
  viewFor: (s, viewer) =>
    viewer === 'table'
      ? { viewer: 'table', turn: s.turn, total: s.total, active: active(s) }
      : {
          viewer,
          turn: s.turn,
          total: s.total,
          active: active(s),
          secret: s.secrets[viewer] ?? '',
        },
  newBotState: (seed) => seed,
  // o bot só recebe a visão: confere que nunca é a da mesa nem de outro assento
  botMove: (view, bot) => {
    if (view.viewer === 'table' || view.active !== view.viewer) throw new Error('visão errada')
    return { action: { type: 'add', n: 1 + (bot % 2) }, bot: bot + 1 }
  },
}
