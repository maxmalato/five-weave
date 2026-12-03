import type { MessageKey } from '@five-weave/content'
import type { GameEvent, SeatId } from '@five-weave/engine'
import type { ClientMessage } from '@five-weave/kit'
import type { FiveWeaveRoomView, FiveWeaveServerMessage, GameView } from '@five-weave/protocol'
import type { LastAction, Toast } from '../types.ts'
import { ApiError, roomInfo, socketUrl } from './api.ts'
import { noticeText, readEvents } from './events.ts'
import { loadToken, saveToken, type Role } from './storage.ts'

type Translate = (key: MessageKey, params?: Readonly<Record<string, string | number>>) => string

/**
 * - connecting: abrindo a conexão;
 * - join: celular sem assento, esperando o nome (tela "Entrar");
 * - open: na sala;
 * - reconnecting: a conexão caiu e estamos tentando de novo (o servidor guarda tudo);
 * - gone: a sala não existe mais (expirou) ou o token não vale.
 */
export type ConnectionStatus = 'connecting' | 'join' | 'open' | 'reconnecting' | 'gone'

/** Espera entre tentativas de reconexão (ms): cresce até 8 s. */
const BACKOFF = [500, 1000, 2000, 4000, 8000] as const

/**
 * Conexão de um aparelho com a sala (WebSocket). Guarda só o que o servidor mandou: a visão da
 * sala e a visão da partida DESTE aparelho (mesa: sem mão nenhuma; celular: só a própria mão).
 * Reconecta sozinha com o token guardado no aparelho e pede o estado completo (`resync`).
 */
export class RoomConnection {
  status = $state<ConnectionStatus>('connecting')
  room = $state.raw<FiveWeaveRoomView | null>(null)
  game = $state.raw<GameView | null>(null)
  seat = $state<SeatId | null>(null)
  last = $state.raw<LastAction | null>(null)
  toasts = $state<Toast[]>([])
  /** Última recusa do servidor ("nameTaken", "refused"...), para a tela explicar. */
  error = $state<string | null>(null)
  /** Por que a sala acabou (a mesa fechou ou todos saíram); null enquanto existe. */
  closed = $state<'table-closed' | 'everyone-left' | null>(null)

  readonly code: string
  private readonly role: Role
  private readonly t: Translate
  private socket: WebSocket | null = null
  private attempts = 0
  private timer: ReturnType<typeof setTimeout> | null = null
  private pendingName: string | null = null
  private toastId = 0
  private disposed = false
  private readonly onVisible = () => {
    if (document.visibilityState !== 'visible' || this.disposed) return
    if (this.socket?.readyState === WebSocket.OPEN) this.send({ type: 'resync' })
    else if (this.status === 'reconnecting') this.reconnectNow()
  }

  /** Chamado com os eventos públicos de cada jogada (a mesa toca os sons). */
  private readonly onEvents: ((events: readonly GameEvent[]) => void) | undefined

  constructor(
    code: string,
    role: Role,
    t: Translate,
    onEvents?: (events: readonly GameEvent[]) => void,
  ) {
    this.code = code
    this.role = role
    this.t = t
    this.onEvents = onEvents
    document.addEventListener('visibilitychange', this.onVisible)
    // celular sem token: espera o nome antes de abrir a conexão
    if (role === 'seat' && loadToken(role, code) === null) this.status = 'join'
    else this.open()
  }

  /** Celular: entra com o nome escolhido. */
  join(name: string): void {
    this.error = null
    this.pendingName = name
    if (this.socket?.readyState === WebSocket.OPEN) {
      this.send({ type: 'hello', name })
    } else if (this.socket === null) {
      this.status = 'connecting'
      this.open()
    }
  }

  send(message: ClientMessage): void {
    if (this.socket?.readyState !== WebSocket.OPEN) return
    this.socket.send(JSON.stringify(message))
  }

  /** Sair de vez (celular): o servidor põe um bot no lugar; o aparelho esquece o token. */
  leave(): void {
    this.send({ type: 'leave' })
    saveToken(this.role, this.code, null)
    this.dispose()
  }

  nameOf = (seat: SeatId): string => this.room?.seats.find((s) => s.seat === seat)?.name ?? seat

  dispose(): void {
    this.disposed = true
    document.removeEventListener('visibilitychange', this.onVisible)
    if (this.timer !== null) clearTimeout(this.timer)
    this.socket?.close(1000, 'bye')
    this.socket = null
  }

  // ---------- conexão ----------

  private open(): void {
    if (this.disposed) return
    const socket = new WebSocket(socketUrl(this.code))
    this.socket = socket
    socket.addEventListener('open', () => {
      this.attempts = 0
      const token = loadToken(this.role, this.code)
      if (token !== null) this.raw({ type: 'hello', token })
      else if (this.pendingName !== null) this.raw({ type: 'hello', name: this.pendingName })
    })
    socket.addEventListener('message', (event) => {
      if (typeof event.data !== 'string') return
      try {
        this.receive(JSON.parse(event.data) as FiveWeaveServerMessage)
      } catch {
        // mensagem ilegível: ignora (o próximo estado completo corrige)
      }
    })
    socket.addEventListener('close', () => {
      if (this.socket !== socket) return
      this.socket = null
      if (!this.disposed && this.status !== 'gone' && this.status !== 'join') this.retry()
    })
  }

  private raw(message: ClientMessage): void {
    this.socket?.send(JSON.stringify(message))
  }

  private retry(): void {
    this.status = 'reconnecting'
    const wait = BACKOFF[Math.min(this.attempts, BACKOFF.length - 1)] ?? 8000
    this.attempts += 1
    this.timer = setTimeout(() => {
      this.timer = null
      // sala que expirou: não adianta insistir
      roomInfo(this.code).then(
        () => {
          this.open()
        },
        (error: unknown) => {
          if (error instanceof ApiError && error.code === 'notFound') this.gone()
          else this.open()
        },
      )
    }, wait)
  }

  private reconnectNow(): void {
    if (this.timer !== null) clearTimeout(this.timer)
    this.timer = null
    this.attempts = 0
    this.open()
  }

  private gone(): void {
    saveToken(this.role, this.code, null)
    this.status = 'gone'
  }

  // ---------- mensagens ----------

  private receive(message: FiveWeaveServerMessage): void {
    switch (message.type) {
      case 'welcome':
        saveToken(this.role, this.code, message.token)
        this.seat = message.seat
        this.pendingName = null
        this.error = null
        this.status = 'open'
        return
      case 'state':
        this.room = message.room
        this.game = message.game
        if (message.game === null) this.last = null
        return
      case 'update': {
        this.room = message.room
        this.game = message.game
        const { last, toasts } = readEvents(message.events, this.last, this.nameOf, this.t)
        this.last = last
        for (const text of toasts) this.toast(text)
        this.onEvents?.(message.events)
        return
      }
      case 'closed':
        this.closed = message.reason
        this.gone()
        return
      case 'notice': {
        const text = noticeText(message.notice, this.nameOf, this.t)
        if (text !== null) this.toast(text)
        return
      }
      case 'error':
        this.error = message.code
        // recusa ao entrar (nome repetido, mesa cheia...): volta para a tela "Entrar"
        if (this.role === 'seat' && this.seat === null && message.code !== 'unknownToken') {
          this.pendingName = null
          this.status = 'join'
          return
        }
        if (message.code === 'unknownToken') {
          // token de outra sala ou que expirou: o celular entra de novo; a mesa abre outra
          saveToken(this.role, this.code, null)
          if (this.role === 'seat') this.status = 'join'
          else this.gone()
        } else if (message.code === 'refused') {
          this.toast(this.t('moveRefused'))
          this.send({ type: 'resync' })
        }
        return
    }
  }

  private toast(text: string): void {
    const id = ++this.toastId
    this.toasts = [...this.toasts, { id, text }].slice(-3)
    setTimeout(() => {
      this.toasts = this.toasts.filter((t) => t.id !== id)
    }, 4500)
  }
}
