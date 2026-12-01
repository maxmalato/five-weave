import {
  CELL_COUNT,
  cellAt,
  cellsOfStamp,
  colOf,
  isTassel,
  patchKind,
  rowOf,
  type GameState,
  type PatchId,
  type TeamId,
} from '@five-weave/engine'

/**
 * Cenários prontos do sandbox (só em desenvolvimento), para ver e testar cada tela sem jogar
 * uma partida inteira. Mexem no estado com cópias; nunca rodam fora do sandbox.
 */
export const PRESETS = ['win', 'needle', 'scissors', 'swap', 'draw'] as const
export type Preset = (typeof PRESETS)[number]

type Writable<T> = { -readonly [K in keyof T]: T[K] }
const withState = (state: GameState, changes: Partial<Writable<GameState>>): GameState => ({
  ...state,
  ...changes,
})

const teamOf = (state: GameState, seat: string): TeamId =>
  state.config.seats.find((s) => s.id === seat)?.team ?? 'plum'

/** Traz para a mão de quem joga um retalho do saco que satisfaz `want` (troca com o 1º da mão). */
function bringToHand(state: GameState, want: (id: PatchId) => boolean): GameState {
  const seat = state.current
  const hand = [...(state.hands[seat] ?? [])]
  if (hand.some(want)) return state
  const bag = [...state.bag]
  const index = bag.findIndex(want)
  const first = hand[0]
  if (index < 0 || first === undefined) return state
  hand[0] = bag[index] ?? first
  bag[index] = first
  return withState(state, { bag, hands: { ...state.hands, [seat]: hand } })
}

/** Quem joga tem 4 botões em fila e o retalho da 5ª casa na mão. */
function win(state: GameState): GameState {
  const seat = state.current
  const team = teamOf(state, seat)
  for (const patchId of state.hands[seat] ?? []) {
    const kind = patchKind(patchId, state.patchCounts)
    if (kind?.kind !== 'stamp') continue
    for (const cell of cellsOfStamp(state.rug, kind.stamp)) {
      const row = rowOf(cell)
      for (let start = colOf(cell) - 4; start <= colOf(cell); start++) {
        const window = [0, 1, 2, 3, 4].map((k) => cellAt(row, start + k))
        if (window.some((c) => c === null || isTassel(state.rug, c))) continue
        const buttons = [...state.buttons]
        for (const c of window) if (c !== null && c !== cell) buttons[c] = team
        return withState(state, { buttons })
      }
    }
  }
  return state
}

/** Botões de outras linhas no tapete e uma Tesoura na mão de quem joga. */
function scissors(state: GameState): GameState {
  const team = teamOf(state, state.current)
  const others = state.teams.filter((t) => t !== team)
  const buttons = [...state.buttons]
  ;[23, 34, 45, 56, 62, 77].forEach(
    (cell, i) => (buttons[cell] = others[i % others.length] ?? null),
  )
  return bringToHand(
    withState(state, { buttons }),
    (id) => patchKind(id, state.patchCounts)?.kind === 'scissors',
  )
}

/** Um retalho de estampa da mão fica sem casa (as 2 casas com botão de outra linha). */
function swap(state: GameState): GameState {
  const seat = state.current
  const team = teamOf(state, seat)
  const other = state.teams.find((t) => t !== team) ?? 'ivory'
  const patchId = (state.hands[seat] ?? []).find(
    (id) => patchKind(id, state.patchCounts)?.kind === 'stamp',
  )
  const kind = patchId === undefined ? null : patchKind(patchId, state.patchCounts)
  if (kind?.kind !== 'stamp') return state
  const buttons = [...state.buttons]
  for (const cell of cellsOfStamp(state.rug, kind.stamp)) buttons[cell] = other
  return withState(state, { buttons })
}

/**
 * Empate: o tapete cheio num padrão sem 5 em fila (no máximo 3), uma casa livre e só uma
 * Agulha na mão de quem joga; ninguém mais tem retalho, e o saco e o cesto estão vazios.
 */
function draw(state: GameState): GameState {
  const pattern: TeamId[] = ['plum', 'ivory', 'graphite', 'plum']
  const free = 44
  const buttons = Array.from({ length: CELL_COUNT }, (_, cell) =>
    isTassel(state.rug, cell) || cell === free
      ? null
      : (pattern[(rowOf(cell) + 2 * colOf(cell)) % 4] ?? 'plum'),
  )
  const needle = Array.from({ length: 200 }, (_, i) => i).find(
    (id) => patchKind(id, state.patchCounts)?.kind === 'needle',
  )
  const hands = Object.fromEntries(
    state.config.seats.map((s) => [
      s.id,
      s.id === state.current && needle !== undefined ? [needle] : [],
    ]),
  )
  return withState(state, { buttons, hands, bag: [], basket: [] })
}

export function applyPreset(state: GameState, preset: Preset): GameState {
  switch (preset) {
    case 'win':
      return win(state)
    case 'needle':
      return bringToHand(state, (id) => patchKind(id, state.patchCounts)?.kind === 'needle')
    case 'scissors':
      return scissors(state)
    case 'swap':
      return swap(state)
    case 'draw':
      return draw(state)
  }
}
