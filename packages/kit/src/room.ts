/**
 * Núcleo da sala: funções puras sobre um registro serializável, sem rede, sem relógio e sem
 * aleatoriedade própria (o servidor passa `now`, sementes e nomes sorteados). O servidor
 * (Durable Object) guarda o registro, entrega as mensagens e chama `tick` no alarme.
 * Regras de desconexão: regras, seção 8; spec, seção 9. Vem do kit do `village-flood`,
 * adaptado à informação escondida por assento.
 */
import { ROOM_TTL_MS, type RoomTimings } from './constants.ts'
import { TABLE_SEAT, type GameDefinition, type SeatEntry, type SeatId } from './definition.ts'

export type RoomStatus = 'lobby' | 'playing' | 'over'

/**
 * Presença de um assento de pessoa:
 * - connected: conectada, joga;
 * - away: a conexão caiu e o bot ainda não assumiu;
 * - bot: o bot joga no lugar dela;
 * - returning: voltou e retoma no início da própria vez seguinte (nunca no meio da vez do bot).
 * Assentos de bot têm sempre `bot`.
 */
export type Presence = 'connected' | 'away' | 'bot' | 'returning'

export interface SeatRecord<P> {
  readonly seat: SeatId
  readonly name: string
  readonly kind: 'human' | 'bot'
  readonly profile: P
  /** SHA-256 do token do aparelho; o token em si nunca é guardado. */
  readonly tokenHash: string | null
  readonly presence: Presence
  /** Quando o bot assume a vez de quem caiu (só durante a vez da pessoa). */
  readonly takeoverAt: number | null
}

/** Mesa (modo mesa): só o hash do token e se está conectada. */
export interface TableRecord {
  readonly tokenHash: string
  readonly connected: boolean
}

export interface RoomRecord<S, P, B> {
  readonly code: string
  readonly status: RoomStatus
  /** Anfitrião: monta as linhas, põe bots e começa. Se sair, o seguinte assume. */
  readonly host: SeatId | null
  /** Na ordem de entrada (é a ordem do revezamento dentro de cada linha). */
  readonly seats: readonly SeatRecord<P>[]
  /** Estado completo da partida (com mãos e saco): NUNCA sai do servidor. */
  readonly game: S | null
  readonly turnKey: string | null
  /** Estado dos bots (PRNG): também nunca sai do servidor. */
  readonly bot: B | null
  /** Próxima jogada de bot (null: a vez não é de bot). */
  readonly nextBotAt: number | null
  readonly nextSeatNumber: number
  readonly table: TableRecord | null
  readonly createdAt: number
  readonly lastActivity: number
}

/** Avisos curtos para a mesa e os celulares. */
export type Notice =
  | { readonly type: 'player-away'; readonly seat: SeatId }
  | { readonly type: 'bot-took-over'; readonly seat: SeatId }
  | { readonly type: 'player-returned'; readonly seat: SeatId }
  | { readonly type: 'table-away' }
  | { readonly type: 'table-back' }
  /** O anfitrião encerrou a partida: todos voltam ao lobby. */
  | { readonly type: 'game-ended'; readonly by: SeatId }

/** Resultado de uma operação: o novo registro, os eventos do jogo e os avisos. */
export interface Outcome<S, E, P, B> {
  readonly record: RoomRecord<S, P, B>
  readonly events: readonly E[]
  readonly notices: readonly Notice[]
  /** Quem fez a jogada (para a interface animar). */
  readonly by: SeatId | null
  /** Código da recusa ("onlyHost", "notYourTurn", "refused:cell-not-allowed"...). */
  readonly error?: string
  /** A sala acabou: o servidor avisa todos, fecha as conexões e apaga o registro. */
  readonly closed?: ClosedReason
}

/** Por que a sala acabou: a mesa fechou, ou não sobrou nenhuma pessoa na partida. */
export type ClosedReason = 'table-closed' | 'everyone-left'

/** O que todos os aparelhos veem da sala (sem tokens, sem partida). */
export interface RoomView<P> {
  readonly code: string
  readonly status: RoomStatus
  readonly host: SeatId | null
  readonly seats: readonly {
    readonly seat: SeatId
    readonly name: string
    readonly kind: 'human' | 'bot'
    readonly profile: P
    readonly presence: Presence
    /** Quanto falta (ms) para o bot assumir a vez de quem caiu; null se não há prazo. */
    readonly takeoverInMs: number | null
  }[]
  /** Por que a partida ainda não pode começar; null se pode. Calculado aqui, não na tela. */
  readonly startProblem: string | null
  readonly table: { readonly connected: boolean } | null
}

type Def<S, A, E, V, P, B> = GameDefinition<S, A, E, V, P, B>
type Out<S, E, P, B> = Outcome<S, E, P, B>

// ---------- Criação e visão ----------

/** Sala nova. Com `tableTokenHash`, quem abriu foi a mesa (modo mesa). */
export function createRoom<S, P, B>(
  code: string,
  now: number,
  tableTokenHash: string | null,
): RoomRecord<S, P, B> {
  return {
    code,
    status: 'lobby',
    host: null,
    seats: [],
    game: null,
    turnKey: null,
    bot: null,
    nextBotAt: null,
    nextSeatNumber: 1,
    table: tableTokenHash === null ? null : { tokenHash: tableTokenHash, connected: false },
    createdAt: now,
    lastActivity: now,
  }
}

const entriesOf = <P>(seats: readonly SeatRecord<P>[]): SeatEntry<P>[] =>
  seats.map(({ seat, name, kind, profile }) => ({ seat, name, kind, profile }))

/** Problema que impede o começo da partida (lobby); null se pode começar. */
export function startProblem<S, A, E, V, P, B>(
  def: Def<S, A, E, V, P, B>,
  record: RoomRecord<S, P, B>,
): string | null {
  if (record.seats.length < def.minSeats) return 'notEnoughSeats'
  if (!record.seats.some((s) => s.kind === 'human')) return 'noHuman'
  if (record.seats.some((s) => s.kind === 'human' && s.presence !== 'connected'))
    return 'someoneAway'
  return def.validateSeats(entriesOf(record.seats))
}

export function roomView<S, A, E, V, P, B>(
  def: Def<S, A, E, V, P, B>,
  record: RoomRecord<S, P, B>,
  now: number,
): RoomView<P> {
  return {
    code: record.code,
    status: record.status,
    host: record.host,
    seats: record.seats.map(({ seat, name, kind, profile, presence, takeoverAt }) => ({
      seat,
      name,
      kind,
      profile,
      presence,
      takeoverInMs: takeoverAt === null ? null : Math.max(0, takeoverAt - now),
    })),
    startProblem: record.status === 'lobby' ? startProblem(def, record) : null,
    table: record.table === null ? null : { connected: record.table.connected },
  }
}

/** A visão da partida para quem está deste lado da conexão (assento ou mesa); null no lobby. */
export function gameViewFor<S, A, E, V, P, B>(
  def: Def<S, A, E, V, P, B>,
  record: RoomRecord<S, P, B>,
  viewer: SeatId,
): V | null {
  if (record.game === null) return null
  if (viewer !== TABLE_SEAT && !record.seats.some((s) => s.seat === viewer)) return null
  return def.viewFor(record.game, viewer)
}

/** Quem controla o assento agora: a pessoa, o bot, ou ninguém (caiu e o bot ainda não assumiu). */
export function controllerOf<P>(seat: SeatRecord<P>): 'human' | 'bot' | 'none' {
  if (seat.kind === 'bot') return 'bot'
  if (seat.presence === 'connected') return 'human'
  if (seat.presence === 'away') return 'none'
  return 'bot'
}

/** Quando o servidor precisa acordar (bot jogar, bot assumir ou sala expirar). */
export function nextWake<S, P, B>(record: RoomRecord<S, P, B>): number {
  let next = record.lastActivity + ROOM_TTL_MS
  if (record.nextBotAt !== null) next = Math.min(next, record.nextBotAt)
  for (const seat of record.seats) {
    if (seat.takeoverAt !== null) next = Math.min(next, seat.takeoverAt)
  }
  return next
}

export const isExpired = <S, P, B>(record: RoomRecord<S, P, B>, now: number): boolean =>
  now >= record.lastActivity + ROOM_TTL_MS

// ---------- Auxiliares ----------

function ok<S, E, P, B>(
  record: RoomRecord<S, P, B>,
  extra: { events?: readonly E[]; notices?: readonly Notice[]; by?: SeatId | null } = {},
): Out<S, E, P, B> {
  return { record, events: extra.events ?? [], notices: extra.notices ?? [], by: extra.by ?? null }
}

function fail<S, E, P, B>(
  record: RoomRecord<S, P, B>,
  error: string,
  detail?: string,
): Out<S, E, P, B> {
  return {
    record,
    events: [],
    notices: [],
    by: null,
    error: detail === undefined ? error : `${error}:${detail}`,
  }
}

function patchSeat<S, P, B>(
  record: RoomRecord<S, P, B>,
  seat: SeatId,
  patch: Partial<SeatRecord<P>>,
): RoomRecord<S, P, B> {
  return { ...record, seats: record.seats.map((s) => (s.seat === seat ? { ...s, ...patch } : s)) }
}

const findSeat = <S, P, B>(record: RoomRecord<S, P, B>, seat: SeatId) =>
  record.seats.find((s) => s.seat === seat)

const touch = <S, P, B>(record: RoomRecord<S, P, B>, now: number): RoomRecord<S, P, B> => ({
  ...record,
  lastActivity: now,
})

const isConnectedHuman = <P>(seat: SeatRecord<P>) =>
  seat.kind === 'human' && (seat.presence === 'connected' || seat.presence === 'returning')

/**
 * Anfitrião: continua o mesmo enquanto estiver conectado; se caiu ou saiu, passa à primeira
 * pessoa conectada, na ordem de entrada (regras, seção 8). Sem ninguém conectado, fica como está.
 */
function electHost<S, P, B>(record: RoomRecord<S, P, B>): RoomRecord<S, P, B> {
  const current = record.host === null ? undefined : findSeat(record, record.host)
  if (current !== undefined && isConnectedHuman(current)) return record
  const next = record.seats.find(isConnectedHuman)
  if (next === undefined) return current === undefined ? { ...record, host: null } : record
  return { ...record, host: next.seat }
}

/** Só o anfitrião conectado comanda o lobby. */
const isHost = <S, P, B>(record: RoomRecord<S, P, B>, seat: SeatId): boolean => {
  const me = findSeat(record, seat)
  return record.host === seat && me !== undefined && isConnectedHuman(me)
}

/** Revanche e voltar ao lobby: o anfitrião ou a própria mesa (tablet e notebook têm toque). */
const canEndCommand = <S, P, B>(record: RoomRecord<S, P, B>, seat: SeatId): boolean =>
  (seat === TABLE_SEAT && record.table !== null) || isHost(record, seat)

const nameTaken = <S, P, B>(record: RoomRecord<S, P, B>, name: string, except?: SeatId) => {
  const lower = name.toLocaleLowerCase()
  return record.seats.some((s) => s.seat !== except && s.name.toLocaleLowerCase() === lower)
}

// ---------- Entrada e saída ----------

/** Pessoa nova (só no lobby). O servidor gera o token e passa só o hash; o nome já vem limpo. */
export function joinRoom<S, A, E, V, P, B>(
  def: Def<S, A, E, V, P, B>,
  record: RoomRecord<S, P, B>,
  name: string | null,
  tokenHash: string,
  now: number,
): Out<S, E, P, B> & { seat?: SeatId } {
  if (record.status !== 'lobby') return fail(record, 'gameStarted')
  if (record.seats.length >= def.maxSeats) return fail(record, 'roomFull')
  if (name === null || name.length === 0) return fail(record, 'invalidName')
  if (nameTaken(record, name)) return fail(record, 'nameTaken')
  const profile = def.freeProfile(record.seats.map((s) => s.profile))
  if (profile === null) return fail(record, 'roomFull')
  const seat = `s${String(record.nextSeatNumber)}`
  const next = electHost<S, P, B>({
    ...touch(record, now),
    host: record.host ?? seat,
    nextSeatNumber: record.nextSeatNumber + 1,
    seats: [
      ...record.seats,
      { seat, name, kind: 'human', profile, tokenHash, presence: 'connected', takeoverAt: null },
    ],
  })
  return { ...ok(next), seat }
}

/**
 * Volta pelo token (mesmo aparelho). A mesa volta na hora. Quem caiu e ainda não foi
 * substituído volta na hora; quem já tinha o bot no lugar retoma no início da própria vez.
 */
export function reconnect<S, E, P, B>(
  record: RoomRecord<S, P, B>,
  tokenHash: string,
  now: number,
): Out<S, E, P, B> & { seat?: SeatId } {
  if (record.table?.tokenHash === tokenHash) {
    const notices: Notice[] =
      record.table.connected || record.status === 'lobby' ? [] : [{ type: 'table-back' }]
    const next = touch({ ...record, table: { ...record.table, connected: true } }, now)
    return { ...ok(next, { notices }), seat: TABLE_SEAT }
  }
  const me = record.seats.find((s) => s.kind === 'human' && s.tokenHash === tokenHash)
  if (me === undefined) return fail(record, 'unknownToken')
  let next = touch(record, now)
  const notices: Notice[] = []
  if (me.presence === 'away') {
    next = patchSeat(next, me.seat, { presence: 'connected', takeoverAt: null })
    if (record.status === 'playing') notices.push({ type: 'player-returned', seat: me.seat })
  } else if (me.presence === 'bot') {
    // o bot termina a vez em andamento; a pessoa retoma no início da própria vez
    next = patchSeat(next, me.seat, {
      presence: record.status === 'playing' ? 'returning' : 'connected',
    })
  }
  return { ...ok(electHost(next), { notices }), seat: me.seat }
}

/** A última conexão do assento (ou da mesa) caiu. */
export function disconnect<S, A, E, V, P, B>(
  def: Def<S, A, E, V, P, B>,
  record: RoomRecord<S, P, B>,
  seat: SeatId,
  now: number,
  timings: RoomTimings,
): Out<S, E, P, B> {
  if (seat === TABLE_SEAT) {
    if (!record.table?.connected) return ok(record)
    const notices: Notice[] = record.status === 'lobby' ? [] : [{ type: 'table-away' }]
    return ok({ ...record, table: { ...record.table, connected: false } }, { notices })
  }
  const me = findSeat(record, seat)
  if (me?.kind !== 'human') return ok(record)
  if (me.presence === 'returning') {
    // voltou e caiu de novo antes de retomar: o bot continua
    return ok(electHost(patchSeat(record, seat, { presence: 'bot' })))
  }
  if (me.presence !== 'connected') return ok(record)
  const myTurn =
    record.status === 'playing' && record.game !== null && def.activeSeat(record.game) === seat
  const next = patchSeat(record, seat, {
    presence: 'away',
    takeoverAt: myTurn ? now + timings.takeoverMs : null,
  })
  const notices: Notice[] = record.status === 'playing' ? [{ type: 'player-away', seat }] : []
  return ok(electHost(next), { notices })
}

/**
 * A pessoa sai de vez. No lobby, o assento é liberado. Na partida (ou no fim dela), um bot
 * assume o assento na hora e para sempre (o token deixa de valer: não há volta). Se não sobrar
 * nenhuma pessoa, a sala acaba. A mesa não "sai": ela fecha a sala (`closeRoom`).
 */
export function leave<S, A, E, V, P, B>(
  def: Def<S, A, E, V, P, B>,
  record: RoomRecord<S, P, B>,
  seat: SeatId,
  now: number,
  timings: RoomTimings,
): Out<S, E, P, B> {
  if (seat === TABLE_SEAT) return fail(record, 'invalidTarget')
  const me = findSeat(record, seat)
  if (me?.kind !== 'human') return fail(record, 'invalidTarget')
  if (record.status === 'lobby') {
    const seats = record.seats.filter((s) => s.seat !== seat)
    return ok(electHost({ ...touch(record, now), seats }))
  }
  let next = electHost(
    patchSeat(touch(record, now), seat, {
      kind: 'bot',
      presence: 'bot',
      tokenHash: null,
      takeoverAt: null,
    }),
  )
  if (!next.seats.some((s) => s.kind === 'human')) {
    return { ...ok(next), closed: 'everyone-left' }
  }
  if (next.status === 'playing') next = schedule(def, next, now, timings)
  return ok(next, { notices: [{ type: 'bot-took-over', seat }] })
}

/** A mesa fecha a sala (o botão "Voltar" da tela grande): todos voltam ao início. */
export function closeRoom<S, E, P, B>(
  record: RoomRecord<S, P, B>,
  by: SeatId,
  now: number,
): Out<S, E, P, B> {
  if (by !== TABLE_SEAT || record.table === null) return fail(record, 'onlyTable')
  return { ...ok(touch(record, now)), closed: 'table-closed' }
}

// ---------- Lobby ----------

/** A pessoa troca o próprio nome (só no lobby). O nome já vem limpo e filtrado. */
export function setName<S, E, P, B>(
  record: RoomRecord<S, P, B>,
  seat: SeatId,
  name: string | null,
  now: number,
): Out<S, E, P, B> {
  if (record.status !== 'lobby') return fail(record, 'gameStarted')
  const me = findSeat(record, seat)
  if (me?.kind !== 'human') return fail(record, 'invalidTarget')
  if (name === null || name.length === 0) return fail(record, 'invalidName')
  if (nameTaken(record, name, seat)) return fail(record, 'nameTaken')
  return ok(patchSeat(touch(record, now), seat, { name }))
}

/** O anfitrião troca um nome impróprio por um apelido sorteado pelo servidor. */
export function renameSeat<S, E, P, B>(
  record: RoomRecord<S, P, B>,
  by: SeatId,
  target: SeatId,
  name: string,
  now: number,
): Out<S, E, P, B> {
  if (record.status !== 'lobby') return fail(record, 'gameStarted')
  if (!isHost(record, by)) return fail(record, 'onlyHost')
  const victim = findSeat(record, target)
  if (victim?.kind !== 'human') return fail(record, 'invalidTarget')
  if (name.length === 0 || nameTaken(record, name, target)) return fail(record, 'nameTaken')
  return ok(patchSeat(touch(record, now), target, { name }))
}

/** O anfitrião muda um assento de linha (1 a 4 por linha). */
export function setTeam<S, A, E, V, P, B>(
  def: Def<S, A, E, V, P, B>,
  record: RoomRecord<S, P, B>,
  by: SeatId,
  target: SeatId,
  raw: unknown,
  now: number,
): Out<S, E, P, B> {
  if (record.status !== 'lobby') return fail(record, 'gameStarted')
  if (!isHost(record, by)) return fail(record, 'onlyHost')
  const seat = findSeat(record, target)
  if (seat === undefined) return fail(record, 'invalidTarget')
  const profile = def.parseProfile(raw)
  if (profile === null) return fail(record, 'invalidProfile')
  const others = record.seats.filter((s) => s.seat !== target).map((s) => s.profile)
  if (!def.hasRoomFor(others, profile)) return fail(record, 'teamFull')
  return ok(patchSeat(touch(record, now), target, { profile }))
}

/** O anfitrião põe um bot numa linha. O nome (único) vem sorteado pelo servidor. */
export function addBot<S, A, E, V, P, B>(
  def: Def<S, A, E, V, P, B>,
  record: RoomRecord<S, P, B>,
  by: SeatId,
  raw: unknown,
  name: string,
  now: number,
): Out<S, E, P, B> {
  if (record.status !== 'lobby') return fail(record, 'gameStarted')
  if (!isHost(record, by)) return fail(record, 'onlyHost')
  if (record.seats.length >= def.maxSeats) return fail(record, 'roomFull')
  const profile = def.parseProfile(raw)
  if (profile === null) return fail(record, 'invalidProfile')
  if (
    !def.hasRoomFor(
      record.seats.map((s) => s.profile),
      profile,
    )
  )
    return fail(record, 'teamFull')
  if (name.length === 0 || nameTaken(record, name)) return fail(record, 'nameTaken')
  const bot: SeatRecord<P> = {
    seat: `s${String(record.nextSeatNumber)}`,
    name,
    kind: 'bot',
    profile,
    tokenHash: null,
    presence: 'bot',
    takeoverAt: null,
  }
  return ok({
    ...touch(record, now),
    nextSeatNumber: record.nextSeatNumber + 1,
    seats: [...record.seats, bot],
  })
}

/** O anfitrião tira um bot, ou uma pessoa que caiu, antes de começar. */
export function removeSeat<S, E, P, B>(
  record: RoomRecord<S, P, B>,
  by: SeatId,
  target: SeatId,
  now: number,
): Out<S, E, P, B> {
  if (record.status !== 'lobby') return fail(record, 'gameStarted')
  if (!isHost(record, by)) return fail(record, 'onlyHost')
  const victim = findSeat(record, target)
  if (victim === undefined || target === by) return fail(record, 'invalidTarget')
  if (victim.kind === 'human' && victim.presence === 'connected')
    return fail(record, 'stillConnected')
  return ok({ ...touch(record, now), seats: record.seats.filter((s) => s.seat !== target) })
}

// ---------- Partida ----------

/** O anfitrião começa a partida. Semente e PRNG dos bots vêm do servidor. */
export function startGame<S, A, E, V, P, B>(
  def: Def<S, A, E, V, P, B>,
  record: RoomRecord<S, P, B>,
  by: SeatId,
  seeds: { readonly game: number; readonly bot: number },
  now: number,
  timings: RoomTimings,
): Out<S, E, P, B> {
  if (record.status !== 'lobby') return fail(record, 'gameStarted')
  if (!isHost(record, by)) return fail(record, 'onlyHost')
  const problem = startProblem(def, record)
  if (problem !== null) return fail(record, 'cannotStart', problem)
  return begin(def, touch(record, now), by, seeds, null, now, timings)
}

function begin<S, A, E, V, P, B>(
  def: Def<S, A, E, V, P, B>,
  record: RoomRecord<S, P, B>,
  by: SeatId,
  seeds: { readonly game: number; readonly bot: number },
  previous: S | null,
  now: number,
  timings: RoomTimings,
): Out<S, E, P, B> {
  const game = def.newGame(entriesOf(record.seats), seeds.game, previous)
  const next: RoomRecord<S, P, B> = {
    ...record,
    status: 'playing',
    game,
    turnKey: null,
    bot: def.newBotState(seeds.bot),
    nextBotAt: null,
  }
  const after = afterGameChange(def, next, now, timings)
  return ok(after.record, { notices: after.notices, by })
}

/** Ação de um celular: só de quem tem a vez e está no controle do próprio assento. */
export function act<S, A, E, V, P, B>(
  def: Def<S, A, E, V, P, B>,
  record: RoomRecord<S, P, B>,
  seat: SeatId,
  raw: unknown,
  now: number,
  timings: RoomTimings,
): Out<S, E, P, B> {
  if (record.status !== 'playing' || record.game === null) return fail(record, 'notPlaying')
  const me = findSeat(record, seat)
  if (me === undefined || controllerOf(me) !== 'human') return fail(record, 'notYourControl')
  if (!def.actorsOf(record.game).includes(seat)) return fail(record, 'notYourTurn')
  const action = def.parseAction(raw)
  if (action === null) return fail(record, 'badAction')
  return applyAction(def, touch(record, now), seat, action, now, timings)
}

function applyAction<S, A, E, V, P, B>(
  def: Def<S, A, E, V, P, B>,
  record: RoomRecord<S, P, B>,
  seat: SeatId,
  action: A,
  now: number,
  timings: RoomTimings,
): Out<S, E, P, B> {
  if (record.game === null) return fail(record, 'notPlaying')
  const result = def.transition(record.game, action, seat)
  if (!result.ok) return fail(record, 'refused', result.reason)
  const after = afterGameChange(def, { ...record, game: result.state }, now, timings)
  return ok(after.record, { events: result.events, notices: after.notices, by: seat })
}

/**
 * Depois de cada mudança no jogo: na vez nova, devolve o assento a quem voltou e passa ao bot
 * o de quem caiu; fim de partida; agenda a próxima jogada de bot.
 */
function afterGameChange<S, A, E, V, P, B>(
  def: Def<S, A, E, V, P, B>,
  record: RoomRecord<S, P, B>,
  now: number,
  timings: RoomTimings,
): { record: RoomRecord<S, P, B>; notices: Notice[] } {
  if (record.game === null) return { record, notices: [] }
  let next = record
  const notices: Notice[] = []
  const key = def.turnKey(record.game)
  if (key !== record.turnKey) {
    // vez nova: o prazo de quem caiu na vez anterior não vale mais
    next = {
      ...next,
      turnKey: key,
      seats: next.seats.map((s) => (s.takeoverAt === null ? s : { ...s, takeoverAt: null })),
    }
    const active = def.activeSeat(record.game)
    const owner = active === null ? undefined : findSeat(next, active)
    if (owner?.kind === 'human') {
      if (owner.presence === 'returning') {
        next = patchSeat(next, owner.seat, { presence: 'connected' })
        notices.push({ type: 'player-returned', seat: owner.seat })
      } else if (owner.presence === 'away') {
        // caiu fora da própria vez: o bot assume no início dela
        next = patchSeat(next, owner.seat, { presence: 'bot' })
        notices.push({ type: 'bot-took-over', seat: owner.seat })
      }
    }
  }
  if (def.isOver(record.game)) {
    next = {
      ...next,
      status: 'over',
      nextBotAt: null,
      seats: next.seats.map((s) => (s.takeoverAt === null ? s : { ...s, takeoverAt: null })),
    }
    return { record: next, notices }
  }
  return { record: schedule(def, next, now, timings), notices }
}

/** Agenda a próxima jogada de bot, se o dono da vez for controlado por bot. */
function schedule<S, A, E, V, P, B>(
  def: Def<S, A, E, V, P, B>,
  record: RoomRecord<S, P, B>,
  now: number,
  timings: RoomTimings,
): RoomRecord<S, P, B> {
  if (record.game === null || record.status !== 'playing') return { ...record, nextBotAt: null }
  const active = def.activeSeat(record.game)
  const owner = active === null ? undefined : findSeat(record, active)
  const botTurn = owner !== undefined && controllerOf(owner) === 'bot'
  return { ...record, nextBotAt: botTurn ? (record.nextBotAt ?? now + timings.botStepMs) : null }
}

/** Alarme: o bot assume a vez de quem caiu e os bots jogam, uma ação por vez. */
export function tick<S, A, E, V, P, B>(
  def: Def<S, A, E, V, P, B>,
  record: RoomRecord<S, P, B>,
  now: number,
  timings: RoomTimings,
): Out<S, E, P, B> {
  if (record.status !== 'playing' || record.game === null) return ok(record)
  let next = record
  const notices: Notice[] = []
  for (const seat of record.seats) {
    if (seat.takeoverAt !== null && seat.takeoverAt <= now && seat.presence === 'away') {
      next = patchSeat(next, seat.seat, { presence: 'bot', takeoverAt: null })
      notices.push({ type: 'bot-took-over', seat: seat.seat })
    }
  }
  next = schedule(def, next, now, timings)
  if (next.nextBotAt === null || next.nextBotAt > now || next.game === null || next.bot === null)
    return ok(next, { notices })
  const active = def.activeSeat(next.game)
  if (active === null) return ok(next, { notices })
  // o bot só recebe a visão do próprio assento, nunca o estado completo
  const decision = def.botMove(def.viewFor(next.game, active), next.bot)
  const result = applyAction(
    def,
    { ...next, bot: decision.bot, nextBotAt: null },
    active,
    decision.action,
    now,
    timings,
  )
  if (result.error !== undefined) {
    // não deveria acontecer (o bot só faz ações legais); evita travar a sala
    return ok({ ...next, bot: decision.bot, nextBotAt: now + timings.botStepMs }, { notices })
  }
  return { ...result, notices: [...notices, ...result.notices] }
}

/**
 * Revanche: nova partida com os mesmos assentos (com `swap`, todos mudam para a linha
 * seguinte). Quem caiu continua com o bot; quem estava voltando já começa no controle.
 */
export function rematch<S, A, E, V, P, B>(
  def: Def<S, A, E, V, P, B>,
  record: RoomRecord<S, P, B>,
  by: SeatId,
  swap: boolean,
  seeds: { readonly game: number; readonly bot: number },
  now: number,
  timings: RoomTimings,
): Out<S, E, P, B> {
  if (record.status !== 'over') return fail(record, 'notOver')
  if (!canEndCommand(record, by)) return fail(record, 'onlyHost')
  const seats = record.seats.map((s): SeatRecord<P> => {
    const profile = swap ? def.nextProfile(s.profile) : s.profile
    if (s.kind === 'bot') return { ...s, profile }
    const presence: Presence =
      s.presence === 'returning' ? 'connected' : s.presence === 'away' ? 'bot' : s.presence
    return { ...s, profile, presence, takeoverAt: null }
  })
  const problem = def.validateSeats(entriesOf(seats))
  if (problem !== null) return fail(record, 'cannotStart', problem)
  return begin(def, { ...touch(record, now), seats }, by, seeds, record.game, now, timings)
}

/** Fecha a partida e volta ao lobby (para mudar as linhas). */
export function backToLobby<S, E, P, B>(
  record: RoomRecord<S, P, B>,
  by: SeatId,
  now: number,
): Out<S, E, P, B> {
  if (record.status !== 'over') return fail(record, 'notOver')
  if (!canEndCommand(record, by)) return fail(record, 'onlyHost')
  return ok(toLobby(record, now))
}

/** O anfitrião encerra a partida em andamento: sem vencedor, todos voltam ao lobby. */
export function endGame<S, E, P, B>(
  record: RoomRecord<S, P, B>,
  by: SeatId,
  now: number,
): Out<S, E, P, B> {
  if (record.status !== 'playing') return fail(record, 'notPlaying')
  if (!isHost(record, by)) return fail(record, 'onlyHost')
  return ok(toLobby(record, now), { notices: [{ type: 'game-ended', by }] })
}

function toLobby<S, P, B>(record: RoomRecord<S, P, B>, now: number): RoomRecord<S, P, B> {
  const seats = record.seats.map((s): SeatRecord<P> => {
    if (s.kind === 'bot') return s
    const presence: Presence =
      s.presence === 'connected' || s.presence === 'returning' ? 'connected' : 'away'
    return { ...s, presence, takeoverAt: null }
  })
  return electHost<S, P, B>({
    ...touch(record, now),
    status: 'lobby',
    seats,
    game: null,
    turnKey: null,
    bot: null,
    nextBotAt: null,
  })
}
