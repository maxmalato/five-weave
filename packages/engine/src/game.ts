import { CELL_COUNT } from './constants.ts'
import { handSizesFor, membersOf, teamCounts, validTeams } from './formation.ts'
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
  | 'buttons'
  | 'seams'
  | 'bag'
  | 'basket'
  | 'hands'
  | 'current'
  | 'swapped'
  | 'nextInTeam'
  | 'skipped'
> {
  buttons: (TeamId | null)[]
  seams: Seam[]
  bag: PatchId[]
  basket: PatchId[]
  hands: Record<SeatId, PatchId[]>
  current: SeatId
  nextInTeam: Record<TeamId, SeatId>
  swapped: boolean
  skipped: SeatId[]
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
    nextInTeam: { ...state.nextInTeam },
    skipped: [...state.skipped],
  }
}

const reject = (reason: RejectReason): TransitionResult => ({ ok: false, reason })

/** O membro seguinte da linha, em revezamento (volta ao primeiro depois do último). */
function memberAfter(state: Pick<GameState, 'config'>, team: TeamId, seat: SeatId): SeatId {
  const members = membersOf(state.config.seats, team)
  const index = members.findIndex((s) => s.id === seat)
  return at(members, (index + 1) % members.length).id
}

/**
 * Passa a vez para a linha seguinte (Ameixa → Marfim → Grafite → Ameixa…) e, dentro dela,
 * para quem é o próximo do revezamento. Cada linha joga 1 vez por rodada, seja qual for o
 * tamanho dela.
 */
function passToNextTeam(d: Draft): void {
  const team = teamOf(d, d.current)
  const nextTeam = at(d.teams, (d.teams.indexOf(team) + 1) % d.teams.length)
  const seat = d.nextInTeam[nextTeam]
  d.current = seat
  d.nextInTeam[nextTeam] = memberAfter(d, nextTeam, seat)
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
  while (hand.length < (d.handSizes[seat] ?? 0)) {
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
 * Passa a vez e pula, em sequência, quem não tem jogada. Se todos os assentos pularem desde a
 * última jogada, a partida termina empatada.
 */
function advance(d: Draft, events: GameEvent[]): void {
  for (;;) {
    passToNextTeam(d)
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
  if (!d.skipped.includes(d.current)) d.skipped.push(d.current)
  if (d.skipped.length >= d.config.seats.length) {
    finish(d, { kind: 'draw' }, events)
    return true
  }
  return false
}

/** Fim de uma jogada (botão posto ou cortado): zera os pulos e passa a vez. */
function endTurn(d: Draft, events: GameEvent[]): void {
  d.skipped = []
  advance(d, events)
}

function validSeats(config: GameConfig, teams: readonly TeamId[]): boolean {
  const ids = config.seats.map((s) => s.id)
  if (new Set(ids).size !== ids.length) return false
  if (ids.some((id) => id.length === 0 || id === 'table')) return false
  if (!config.seats.every((seat) => teams.includes(seat.team))) return false
  return config.firstTeam === undefined || teams.includes(config.firstTeam)
}

/**
 * Começa uma partida: valida as linhas e os assentos, monta os retalhos, embaralha o saco com
 * a semente, distribui as mãos e sorteia a linha que começa, com chances iguais (ou usa
 * `config.firstTeam`, na revanche). Joga primeiro o 1º assento dessa linha.
 * Os dados (regras e tapete) vêm do chamador, já validados pelo content.
 */
export function newGame(config: GameConfig, data: GameData, seed: number): NewGameResult {
  const { rules, rug } = data
  if (rug.id !== config.rugId) return { ok: false, reason: 'rug-mismatch' }
  if (validateRugLayout(rug).length > 0) return { ok: false, reason: 'invalid-rug' }
  const teams = [...rules.teamOrder]
  if (!validSeats(config, teams)) return { ok: false, reason: 'invalid-seats' }
  const handSizes = handSizesFor(rules, config.seats)
  if (!validTeams(rules, teamCounts(rules, config.seats)) || handSizes === null) {
    return { ok: false, reason: 'invalid-formation' }
  }
  const dealt = Object.values(handSizes).reduce((a, b) => a + b, 0)
  if (dealt > totalPatches(rules.patchCounts)) {
    return { ok: false, reason: 'not-enough-patches' }
  }

  let rng = createRng(seed)
  const shuffled = shuffle(rng, allPatchIds(rules.patchCounts))
  rng = shuffled.rng
  const bag = shuffled.value
  const hands: Record<SeatId, PatchId[]> = {}
  for (const seat of config.seats) {
    const size = handSizes[seat.id] ?? 0
    hands[seat.id] = bag.splice(bag.length - size, size)
  }

  let firstTeam = config.firstTeam
  if (firstTeam === undefined) {
    const drawn = nextInt(rng, teams.length)
    rng = drawn.rng
    firstTeam = at(teams, drawn.value)
  }
  const first = at(membersOf(config.seats, firstTeam), 0).id
  const nextInTeam = Object.fromEntries(
    teams.map((team) => [
      team,
      team === firstTeam
        ? memberAfter({ config }, team, first)
        : at(membersOf(config.seats, team), 0).id,
    ]),
  ) as Record<TeamId, SeatId>

  const d: Draft = {
    config,
    rug,
    patchCounts: rules.patchCounts,
    teams,
    firstTeam,
    seamsToWin: rules.seamsToWin,
    handSizes,
    buttons: new Array<TeamId | null>(CELL_COUNT).fill(null),
    seams: [],
    bag,
    basket: [],
    hands,
    current: first,
    nextInTeam,
    swapped: false,
    skipped: [],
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

/**
 * As próximas vezes, depois da atual, na ordem da vez por linha (sem prever pulos), até cada
 * assento aparecer uma vez. Pública: serve para a tela mostrar quando a vez chega.
 */
export function upcomingTurns(state: GameState): SeatId[] {
  if (state.status !== 'playing') return []
  const d = draftOf(state)
  const seen = new Set<SeatId>([d.current])
  const order: SeatId[] = []
  const limit = state.config.seats.length * state.teams.length
  while (seen.size < state.config.seats.length && order.length < limit) {
    passToNextTeam(d)
    order.push(d.current)
    seen.add(d.current)
  }
  return order
}

/** Quem pode agir agora: só o assento da vez, enquanto a partida corre. */
export const actorsOf = (state: GameState): SeatId[] =>
  state.status === 'playing' ? [state.current] : []
