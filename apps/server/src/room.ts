/**
 * Uma sala: um Durable Object por sala (spec, seção 8). Adaptador fino entre a Cloudflare
 * (WebSocket com hibernação, armazenamento SQLite e alarme) e o kit, que tem toda a lógica.
 *
 * O servidor é a única fonte da verdade: guarda o estado completo (com as mãos e o saco),
 * valida quem envia cada ação e manda a cada conexão SÓ a visão dela (`viewFor`): a mesa
 * recebe a visão da mesa e cada celular, a do próprio assento. Nada de mão alheia, ordem do
 * saco ou semente sai daqui, nem em log.
 */
import { DurableObject } from 'cloudflare:workers'
import { parsePlayerName } from '@five-weave/content'
import type { GameEvent, GameState, RngState, TeamId } from '@five-weave/engine'
import {
  DEFAULT_TIMINGS,
  MESSAGE_LIMIT,
  RateLimiter,
  TABLE_MESSAGES,
  TABLE_SEAT,
  act,
  addBot,
  backToLobby,
  closeRoom,
  endGame,
  createRoom,
  disconnect,
  gameViewFor,
  isExpired,
  joinRoom,
  leave,
  nextWake,
  parseClientMessage,
  reconnect,
  rematch,
  removeSeat,
  renameSeat,
  roomView,
  setName,
  setTeam,
  startGame,
  tick,
  type ClientMessage,
  type ClosedReason,
  type Outcome,
  type RoomRecord,
  type RoomTimings,
  type SeatId,
} from '@five-weave/kit'
import type { FiveWeaveServerMessage, RoomInfo } from '@five-weave/protocol'
import { fiveWeave as def } from './definition.ts'
import { botName, replacementName } from './names.ts'
import { hashToken, newToken, randomUint32 } from './random.ts'

type Record_ = RoomRecord<GameState, TeamId, RngState>
type Out = Outcome<GameState, GameEvent, TeamId, RngState>

/** O que fica preso a cada conexão (sobrevive à hibernação). Nunca o token. */
interface Attachment {
  /** Assento da conexão (ou `table`); null antes de entrar. */
  readonly seat: SeatId | null
  /** Identificador da conexão, só para o limite de mensagens. */
  readonly id: string
}

const seeds = () => ({ game: randomUint32(), bot: randomUint32() })

export class Room extends DurableObject<Env> {
  private record: Record_ | null = null
  /** Mensagens por conexão (em memória: zera se a sala hibernar). */
  private readonly limiter = new RateLimiter(MESSAGE_LIMIT.count, MESSAGE_LIMIT.windowMs)

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env)
    void ctx.blockConcurrencyWhile(async () => {
      this.record = (await ctx.storage.get<Record_>('room')) ?? null
    })
  }

  /** A sala (as mensagens só chegam aqui depois de conferir que ela existe). */
  private get live(): Record_ {
    if (this.record === null) throw new Error('Sala inexistente.')
    return this.record
  }

  private get timings(): RoomTimings {
    const number = (value: string | undefined, fallback: number) => {
      const n = Number(value)
      return value !== undefined && Number.isFinite(n) && n >= 0 ? n : fallback
    }
    return {
      takeoverMs: number(this.env.TAKEOVER_MS, DEFAULT_TIMINGS.takeoverMs),
      botStepMs: number(this.env.BOT_STEP_MS, DEFAULT_TIMINGS.botStepMs),
    }
  }

  // ---------- chamadas do Worker (RPC) ----------

  /** Cria a sala (com o hash do token da mesa, ou null no modo online); false se o código já existe. */
  async init(code: string, tableTokenHash: string | null): Promise<boolean> {
    if (this.record !== null) return false
    this.record = createRoom(code, Date.now(), tableTokenHash)
    await this.persist()
    return true
  }

  /** Resumo para a tela "Entrar" (sem nomes nem partida). */
  info(): RoomInfo | null {
    if (this.record === null) return null
    return {
      code: this.record.code,
      status: this.record.status,
      seats: this.record.seats.length,
      maxSeats: def.maxSeats,
      mode: this.record.table === null ? 'online' : 'table',
    }
  }

  override fetch(request: Request): Response {
    if (request.headers.get('Upgrade') !== 'websocket') {
      return Response.json({ error: 'expectedWebSocket' }, { status: 426 })
    }
    if (this.record === null) return Response.json({ error: 'notFound' }, { status: 404 })
    const pair = new WebSocketPair()
    const [client, server] = [pair[0], pair[1]]
    this.ctx.acceptWebSocket(server)
    server.serializeAttachment({ seat: null, id: crypto.randomUUID() } satisfies Attachment)
    return new Response(null, { status: 101, webSocket: client })
  }

  // ---------- WebSocket ----------

  override async webSocketMessage(ws: WebSocket, data: string | ArrayBuffer): Promise<void> {
    if (this.record === null) {
      ws.close(1000, 'room closed')
      return
    }
    if (!this.limiter.allow(this.attachment(ws).id, Date.now())) {
      this.send(ws, { type: 'error', code: 'tooManyMessages' })
      return
    }
    const message = typeof data === 'string' ? parseClientMessage(data) : null
    if (message === null) {
      this.send(ws, { type: 'error', code: 'badMessage' })
      return
    }
    await this.handle(ws, message)
  }

  override async webSocketClose(ws: WebSocket): Promise<void> {
    await this.closed(ws)
  }

  override async webSocketError(ws: WebSocket): Promise<void> {
    await this.closed(ws)
  }

  override async alarm(): Promise<void> {
    if (this.record === null) return
    const now = Date.now()
    if (isExpired(this.record, now)) {
      // a sala some com os nomes (regras, seção 13)
      for (const ws of this.ctx.getWebSockets()) ws.close(1000, 'room expired')
      await this.ctx.storage.deleteAll()
      this.record = null
      return
    }
    await this.commit(tick(def, this.record, now, this.timings))
  }

  // ---------- mensagens ----------

  private async handle(ws: WebSocket, message: ClientMessage): Promise<void> {
    const record = this.live
    const seat = this.attachment(ws).seat
    const now = Date.now()
    if (message.type === 'hello') {
      await this.hello(ws, seat, message)
      return
    }
    if (seat === null) {
      this.send(ws, { type: 'error', code: 'notJoined' })
      return
    }
    // a mesa só mostra a partida (e, com toque, pede revanche ou volta ao lobby)
    if (seat === TABLE_SEAT && !TABLE_MESSAGES.includes(message.type)) {
      this.send(ws, { type: 'error', code: 'tableCannotPlay' })
      return
    }
    const names = () => record.seats.map((s) => s.name)
    switch (message.type) {
      case 'resync':
        this.sendState(ws, seat)
        return
      case 'set-name':
        return this.commit(setName(record, seat, parsePlayerName(message.name), now), ws)
      case 'set-team':
        return this.commit(setTeam(def, record, seat, message.seat, message.team, now), ws)
      case 'add-bot':
        return this.commit(
          addBot(def, record, seat, message.team, botName(names(), message.locale), now),
          ws,
        )
      case 'remove-seat':
        return this.commit(removeSeat(record, seat, message.seat, now), ws)
      case 'rename-seat':
        return this.commit(
          renameSeat(record, seat, message.seat, replacementName(names(), message.locale), now),
          ws,
        )
      case 'start':
        return this.commit(startGame(def, record, seat, seeds(), now, this.timings), ws)
      case 'action':
        return this.commit(act(def, record, seat, message.action, now, this.timings), ws)
      case 'rematch':
        return this.commit(
          rematch(def, record, seat, message.swapTeams, seeds(), now, this.timings),
          ws,
        )
      case 'back-to-lobby':
        return this.commit(backToLobby(record, seat, now), ws)
      case 'end-game':
        return this.commit(endGame(record, seat, now), ws)
      case 'close-room':
        return this.commit(closeRoom(record, seat, now), ws)
      case 'leave': {
        const out = leave(def, record, seat, now, this.timings)
        if (out.error !== undefined) {
          this.sendError(ws, out.error)
          return
        }
        // a pessoa saiu de vez: esta conexão não fala mais pelo assento
        ws.serializeAttachment({ ...this.attachment(ws), seat: null } satisfies Attachment)
        await this.commit(out, ws)
        ws.close(1000, 'left')
        return
      }
    }
  }

  private async hello(
    ws: WebSocket,
    current: SeatId | null,
    message: Extract<ClientMessage, { type: 'hello' }>,
  ): Promise<void> {
    if (current !== null) {
      this.sendState(ws, current)
      return
    }
    const record = this.live
    const now = Date.now()
    let out: Out & { seat?: SeatId }
    let token: string
    if (message.token !== undefined) {
      token = message.token
      out = reconnect(record, await hashToken(token), now)
    } else {
      token = newToken()
      const name = parsePlayerName(message.name ?? '')
      out = joinRoom(def, record, name, await hashToken(token), now)
    }
    if (out.error !== undefined || out.seat === undefined) {
      this.sendError(ws, out.error ?? 'refused')
      return
    }
    ws.serializeAttachment({ ...this.attachment(ws), seat: out.seat } satisfies Attachment)
    this.send(ws, { type: 'welcome', seat: out.seat, token })
    await this.commit(out)
  }

  private async closed(ws: WebSocket): Promise<void> {
    const seat = this.attachment(ws).seat
    if (this.record === null || seat === null) return
    // outra conexão (aba ou aparelho) do mesmo assento ainda aberta: continua conectado
    const others = this.ctx
      .getWebSockets()
      .filter((o) => o !== ws && this.attachment(o).seat === seat)
    if (others.length > 0) return
    await this.commit(disconnect(def, this.record, seat, Date.now(), this.timings))
  }

  // ---------- auxiliares ----------

  /** Aplica o resultado: recusa para quem pediu, ou grava e manda a cada um a própria visão. */
  private async commit(out: Out, ws?: WebSocket): Promise<void> {
    if (out.error !== undefined) {
      if (ws !== undefined) this.sendError(ws, out.error)
      return
    }
    if (out.closed !== undefined) {
      await this.close(out.closed)
      return
    }
    const changed = out.record !== this.record
    this.record = out.record
    if (changed) await this.persist()
    const now = Date.now()
    const room = roomView(def, out.record, now)
    for (const socket of this.ctx.getWebSockets()) {
      const seat = this.attachment(socket).seat
      if (seat === null) continue
      const game = gameViewFor(def, out.record, seat)
      if (out.events.length > 0) {
        this.send(socket, { type: 'update', room, game, events: out.events, by: out.by })
      } else if (changed) {
        this.send(socket, { type: 'state', room, game })
      }
      for (const notice of out.notices) this.send(socket, { type: 'notice', notice })
    }
  }

  /** A sala acabou: avisa todos, fecha as conexões e apaga tudo (os nomes somem com ela). */
  private async close(reason: ClosedReason): Promise<void> {
    for (const socket of this.ctx.getWebSockets()) {
      this.send(socket, { type: 'closed', reason })
      try {
        socket.close(1000, 'room closed')
      } catch {
        // já fechada
      }
    }
    this.record = null
    await this.ctx.storage.deleteAlarm()
    await this.ctx.storage.deleteAll()
  }

  private sendState(ws: WebSocket, seat: SeatId): void {
    const record = this.live
    this.send(ws, {
      type: 'state',
      room: roomView(def, record, Date.now()),
      game: gameViewFor(def, record, seat),
    })
  }

  /** "refused:cell-not-allowed" → { code: "refused", detail: "cell-not-allowed" }. */
  private sendError(ws: WebSocket, error: string): void {
    const [code = 'refused', detail] = error.split(':')
    this.send(ws, { type: 'error', code, ...(detail === undefined ? {} : { detail }) })
  }

  private attachment(ws: WebSocket): Attachment {
    return (ws.deserializeAttachment() as Attachment | null) ?? { seat: null, id: 'unknown' }
  }

  private send(ws: WebSocket, message: FiveWeaveServerMessage): void {
    try {
      ws.send(JSON.stringify(message))
    } catch {
      // conexão já fechada: a próxima recebe o estado completo (resync)
    }
  }

  /** Grava a sala e agenda o próximo alarme: jogada de bot, bot assumindo ou expiração. */
  private async persist(): Promise<void> {
    const record = this.live
    await this.ctx.storage.put('room', record)
    await this.ctx.storage.setAlarm(nextWake(record))
  }
}
