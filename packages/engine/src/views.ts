import { upcomingTurns } from './game.ts'
import { legalMoves } from './moves.ts'
import { lockedCells, longestRun } from './seams.ts'
import type { GameState, PublicView, SeatId, SeatView, TableView, TeamId } from './types.ts'

/** Parte pública do estado. Cópias: quem recebe a visão não altera o estado. */
function publicView(state: GameState): PublicView {
  const longest: Partial<Record<TeamId, number>> = {}
  for (const team of state.teams) longest[team] = longestRun(state.rug, state.buttons, team)
  return {
    rugId: state.config.rugId,
    patchCounts: { ...state.patchCounts },
    seats: state.config.seats.map((seat) => ({ ...seat })),
    seamsToWin: state.seamsToWin,
    buttons: [...state.buttons],
    basket: [...state.basket],
    bagCount: state.bag.length,
    handCounts: Object.fromEntries(
      state.config.seats.map((s) => [s.id, state.hands[s.id]?.length ?? 0]),
    ),
    current: state.current,
    upcoming: upcomingTurns(state),
    swapped: state.swapped,
    turn: state.turn,
    seams: state.seams.map((seam) => ({ team: seam.team, cells: [...seam.cells] })),
    locked: [...lockedCells(state.rug, state.seams)].sort((a, b) => a - b),
    longestRun: longest,
    status: state.status,
    result: state.result === null ? null : { ...state.result },
  }
}

/**
 * Visão de quem olha (spec, 4.1, e seção 11). NUNCA é o estado inteiro:
 * - `'table'` → `TableView`, sem nenhuma mão;
 * - um assento → `SeatView`, só com a PRÓPRIA mão e as jogadas dela.
 * Nenhuma das duas traz a ordem do saco, o estado do PRNG ou a semente.
 */
export function viewFor(state: GameState, viewer: 'table'): TableView
export function viewFor(state: GameState, viewer: SeatId): SeatView
export function viewFor(state: GameState, viewer: SeatId): TableView | SeatView
export function viewFor(state: GameState, viewer: SeatId): TableView | SeatView {
  if (viewer === 'table') return { ...publicView(state), viewer: 'table' }
  if (!state.config.seats.some((s) => s.id === viewer)) throw new Error('Assento desconhecido.')
  const legal = legalMoves(state, viewer)
  return {
    ...publicView(state),
    viewer: 'seat',
    me: viewer,
    hand: [...(state.hands[viewer] ?? [])],
    legal: {
      canSwap: legal.canSwap,
      patches: legal.patches.map((p) => ({
        patchId: p.patchId,
        cells: [...p.cells],
        dead: p.dead,
      })),
    },
  }
}
