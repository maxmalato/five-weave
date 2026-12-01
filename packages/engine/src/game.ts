import { CELL_COUNT } from './constants.ts'
import { findFormation, handSizeFor, teamsFor } from './formation.ts'
import { canDraw, isDead, isStuck, playableCells, teamOf } from './moves.ts'
import { allPatchIds, patchKind, totalPatches } from './patches.ts'
import { createRng, nextInt, shuffle } from './rng.ts'
import { validateRugLayout } from './rug.ts'
import { newSeams } from './seams.ts'
import type {
  Action,
  Ctx,
  GameConfig,
  GameData,
  GameEvent,
  GameResult,
  GameState,
  NewGameResult,
  PatchId,
  RejectReason,
  Seam,
  SeatId,
  TeamId,
  TransitionResult,
} from './types.ts'
import { at } from './util.ts'

/** Cópia mutável do estado, usada só dentro de uma transição (a entrada nunca muda). */
interface Draft extends Omit<
  GameState,
  'buttons' | 'seams' | 'bag' | 'basket' | 'hands' | 'current' | 'swapped'
> {
  buttons: (TeamId | null)[]
  seams: Seam[]
  bag: PatchId[]
  basket: PatchId[]
  hands: Record<SeatId, PatchId[]>
  current: SeatId
  swapped: boolean
  consecutiveSkips: number
  turn: number
  status: GameState['status']
  result: GameResult | null
  rng: GameState['rng']
}

function draftOf(state: GameState): Draft {
  return {
    ...state,
    buttons: [...state.buttons],
    seams: [...state.seams],
    bag: [...state.bag],
    basket: [...state.basket],
    hands: Object.fromEntries(Object.entries(state.hands).map(([seat, hand]) => [seat, [...hand]])),
  }
}

const reject = (reason: RejectReason): TransitionResult => ({ ok: false, reason })

/** Próximo assento na ordem de jogo (alternada entre as linhas). */
function nextSeat(state: GameState): SeatId {
  const seats = state.config.seats
  const index = seats.findIndex((s) => s.id === state.current)
  return at(seats, (index + 1) % seats.length).id
}

function finish(d: Draft, result: GameResult, events: GameEvent[]): void {
  d.status = 'finished'
  d.result = result
  events.push({ type: 'game-finished', result })
}

/**
 * Compra um retalho do topo do saco. Se o saco esvaziar, o cesto é embaralhado de volta (com o
 * PRNG) e vira o novo saco. Sem saco e sem cesto, devolve `null`.
 */
function drawOne(d: Draft, events: GameEvent[]): PatchId | null {
  if (d.bag.length === 0) {
    if (d.basket.length === 0) return null
    const shuffled = shuffle(d.rng, d.basket)
    d.rng = shuffled.rng
    d.bag = shuffled.value
    d.basket = []
    events.push({ type: 'bag-reshuffled', size: d.bag.length })
  }
  return d.bag.pop() ?? null
}

/** Repõe a mão até o tamanho da partida (privado; o evento só traz a quantidade). */
function refill(d: Draft, seat: SeatId, events: GameEvent[]): void {
  const hand = d.hands[seat] ?? []
  let count = 0
  while (hand.length < d.handSize) {
    const patchId = drawOne(d, events)
    if (patchId === null) break
    hand.push(patchId)
    count++
  }
  d.hands[seat] = hand
  if (count > 0) events.push({ type: 'hand-refilled', seat, count })
}

/** Tira o retalho da mão (ele já foi conferido). */
function takeFromHand(d: Draft, seat: SeatId, patchId: PatchId): void {
  const hand = d.hands[seat] ?? []
  hand.splice(hand.indexOf(patchId), 1)
}

/**
 * Passa a vez e pula, em sequência, quem não tem jogada. Se todos pularem em sequência (uma
 * volta completa), a partida termina empatada.
 */
function advance(d: Draft, events: GameEvent[]): void {
  for (;;) {
    d.current = nextSeat(d)
    d.swapped = false
    d.turn += 1
    events.push({ type: 'turn-passed', next: d.current })
    if (!isStuck(d, d.current)) return
    if (skip(d, events)) return
  }
}

/** Pula o assento da vez. Devolve `true` se a partida acabou empatada. */
function skip(d: Draft, events: GameEvent[]): boolean {
  events.push({ type: 'turn-skipped', seat: d.current })
  d.consecutiveSkips += 1
  if (d.consecutiveSkips >= d.config.seats.length) {
    finish(d, { kind: 'draw' }, events)
    return true
  }
  return false
}

/** Fim de uma jogada (botão posto ou cortado): zera os pulos e passa a vez. */
function endTurn(d: Draft, events: GameEvent[]): void {
  d.consecutiveSkips = 0
  advance(d, events)
}

function validSeats(config: GameConfig, teams: readonly TeamId[]): boolean {
  const ids = config.seats.map((s) => s.id)
  if (new Set(ids).size !== ids.length) return false
  if (ids.some((id) => id.length === 0 || id === 'table')) return false
  if (!config.seats.every((seat, i) => seat.team === teams[i % teams.length])) return false
  return config.first === undefined || ids.includes(config.first)
}

/**
 * Começa uma partida: valida a formação e os assentos, monta os retalhos, embaralha o saco com
 * a semente, distribui as mãos e sorteia quem começa (ou usa `config.first`, na revanche).
 * Os dados (regras e tapete) vêm do chamador, já validados pelo content.
 */
export function newGame(config: GameConfig, data: GameData, seed: number): NewGameResult {
  const { rules, rug } = data
  if (rug.id !== config.rugId) return { ok: false, reason: 'rug-mismatch' }
  if (validateRugLayout(rug).length > 0) return { ok: false, reason: 'invalid-rug' }
  const players = config.seats.length
  const formation = findFormation(rules, players, config.teams)
  const handSize = handSizeFor(rules, players)
  if (formation === undefined || handSize === null) {
    return { ok: false, reason: 'invalid-formation' }
  }
  const teams = teamsFor(rules, config.teams)
  if (!validSeats(config, teams)) return { ok: false, reason: 'invalid-seats' }
  if (handSize * players > totalPatches(rules.patchCounts)) {
    return { ok: false, reason: 'not-enough-patches' }
  }

  let rng = createRng(seed)
  const shuffled = shuffle(rng, allPatchIds(rules.patchCounts))
  rng = shuffled.rng
  const bag = shuffled.value
  const hands: Record<SeatId, PatchId[]> = {}
  for (const seat of config.seats) hands[seat.id] = bag.splice(bag.length - handSize, handSize)

  let first = config.first
  if (first === undefined) {
    const drawn = nextInt(rng, players)
    rng = drawn.rng
    first = at(config.seats, drawn.value).id
  }

  const d: Draft = {
    config,
    rug,
    patchCounts: rules.patchCounts,
    teams,
    seamsToWin: formation.seamsToWin,
    handSize,
    buttons: new Array<TeamId | null>(CELL_COUNT).fill(null),
    seams: [],
    bag,
    basket: [],
    hands,
    current: first,
    swapped: false,
    consecutiveSkips: 0,
    turn: 1,
    status: 'playing',
    result: null,
    rng,
  }
  const events: GameEvent[] = [{ type: 'game-started', first }]
  if (isStuck(d, d.current) && !skip(d, events)) advance(d, events)
  return { ok: true, state: d, events }
}

/** Formato da ação (o servidor também valida com o schema do protocolo). */
function isWellFormed(action: unknown): boolean {
  if (typeof action !== 'object' || action === null) return false
  const candidate = action as Record<string, unknown>
  if (!Number.isInteger(candidate['patchId'])) return false
  switch (candidate['type']) {
    case 'swap':
      return true
    case 'play-stamp':
    case 'play-needle':
    case 'cut':
      return Number.isInteger(candidate['cell'])
    default:
      return false
  }
}

const KIND_OF_ACTION = {
  'play-stamp': 'stamp',
  'play-needle': 'needle',
  cut: 'scissors',
} as const

/**
 * Aplica a ação do assento `ctx.seat`. Função pura: nunca muta a entrada e devolve o novo
 * estado com os eventos (sempre públicos), ou a razão da recusa.
 */
export function transition(state: GameState, action: Action, ctx: Ctx): TransitionResult {
  if (state.status !== 'playing') return reject('game-over')
  if (ctx.seat !== state.current) return reject('not-your-turn')
  if (!isWellFormed(action)) return reject('invalid-action')
  const seat = ctx.seat
  const hand = state.hands[seat] ?? []
  if (!hand.includes(action.patchId)) return reject('patch-not-in-hand')
  const kind = patchKind(action.patchId, state.patchCounts)
  if (kind === null) return reject('patch-not-in-hand')

  const events: GameEvent[] = []

  if (action.type === 'swap') {
    if (state.swapped) return reject('swap-already-used')
    if (!isDead(state, seat, action.patchId)) return reject('patch-not-dead')
    if (!canDraw(state)) return reject('nothing-to-draw')
    const d = draftOf(state)
    // Compra ANTES de pôr o retalho trocado no cesto: ele nunca volta na mesma troca.
    const drawn = drawOne(d, events)
    if (drawn === null) return reject('nothing-to-draw')
    takeFromHand(d, seat, action.patchId)
    d.basket.push(action.patchId)
    d.hands[seat]?.push(drawn)
    d.swapped = true
    events.push({ type: 'patch-swapped', seat, patchId: action.patchId })
    events.push({ type: 'hand-refilled', seat, count: 1 })
    if (isStuck(d, seat) && !skip(d, events)) advance(d, events)
    return { ok: true, state: d, events }
  }

  if (kind.kind !== KIND_OF_ACTION[action.type]) return reject('wrong-patch-kind')
  if (!playableCells(state, seat, action.patchId).includes(action.cell)) {
    return reject('cell-not-allowed')
  }

  const d = draftOf(state)
  const team = teamOf(state, seat)
  takeFromHand(d, seat, action.patchId)

  if (action.type === 'cut') {
    const victim = state.buttons[action.cell]
    if (victim === null || victim === undefined) return reject('cell-not-allowed')
    d.buttons[action.cell] = null
    events.push({ type: 'button-cut', seat, victim, cell: action.cell, patchId: action.patchId })
    // Compra antes de pôr o retalho jogado no cesto.
    refill(d, seat, events)
    d.basket.push(action.patchId)
    endTurn(d, events)
    return { ok: true, state: d, events }
  }

  d.buttons[action.cell] = team
  events.push({ type: 'button-placed', seat, team, cell: action.cell, patchId: action.patchId })
  refill(d, seat, events)
  d.basket.push(action.patchId)

  for (const seam of newSeams(d.rug, d.buttons, d.seams, team, action.cell)) {
    d.seams.push(seam)
    const total = d.seams.filter((s) => s.team === team).length
    events.push({ type: 'seam-formed', team, cells: seam.cells, seams: total })
  }
  const teamSeams = d.seams.filter((s) => s.team === team).length
  if (teamSeams >= d.seamsToWin) {
    finish(d, { kind: 'win', team }, events)
    return { ok: true, state: d, events }
  }
  endTurn(d, events)
  return { ok: true, state: d, events }
}

/** Quem pode agir agora: só o assento da vez, enquanto a partida corre. */
export const actorsOf = (state: GameState): SeatId[] =>
  state.status === 'playing' ? [state.current] : []
