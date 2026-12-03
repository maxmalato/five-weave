/**
 * Mensagens entre o aparelho e a sala (JSON por WebSocket). O envelope é genérico; o conteúdo
 * de jogo (ação, linha) é validado pela GameDefinition. O servidor nunca confia no que chega:
 * tudo passa por `parseClientMessage` antes de ser usado.
 */
import { MAX_MESSAGE_BYTES } from './constants.ts'
import type { SeatId } from './definition.ts'
import type { ClosedReason, Notice, RoomView } from './room.ts'

/** Idiomas aceitos para o que o servidor sorteia (nome de bot, apelido de troca). */
export type NameLocale = 'pt-BR' | 'en'

export type ClientMessage =
  /** Entrar: com token (volta ao mesmo assento, ou a mesa volta) ou com nome (assento novo). */
  | { readonly type: 'hello'; readonly token?: string; readonly name?: string }
  | { readonly type: 'set-name'; readonly name: string }
  | { readonly type: 'set-team'; readonly seat: SeatId; readonly team: unknown }
  | { readonly type: 'add-bot'; readonly team: unknown; readonly locale: NameLocale }
  | { readonly type: 'remove-seat'; readonly seat: SeatId }
  | { readonly type: 'rename-seat'; readonly seat: SeatId; readonly locale: NameLocale }
  | { readonly type: 'start' }
  | { readonly type: 'action'; readonly action: unknown }
  | { readonly type: 'rematch'; readonly swapTeams: boolean }
  | { readonly type: 'back-to-lobby' }
  /** Só o anfitrião: encerra a partida em andamento e volta todos ao lobby. */
  | { readonly type: 'end-game' }
  /** Só a mesa: fecha a sala para todos (botão "Voltar" da tela grande). */
  | { readonly type: 'close-room' }
  /** Pede o estado completo de novo (reconexão, aba voltando do segundo plano). */
  | { readonly type: 'resync' }
  | { readonly type: 'leave' }

/**
 * O que a mesa pode mandar: ela só mostra a partida. Em tablet e notebook, dá para tocar em
 * "revanche" e "voltar ao lobby" na própria mesa.
 */
export const TABLE_MESSAGES: readonly ClientMessage['type'][] = [
  'hello',
  'resync',
  'rematch',
  'back-to-lobby',
  'close-room',
]

/**
 * Do servidor para UM aparelho. `game` é sempre o resultado de `viewFor` para quem recebe:
 * a mesa recebe a visão da mesa (sem nenhuma mão) e cada celular, a do próprio assento.
 */
export type ServerMessage<V, E, P> =
  | { readonly type: 'welcome'; readonly seat: SeatId; readonly token: string }
  | { readonly type: 'state'; readonly room: RoomView<P>; readonly game: V | null }
  | {
      readonly type: 'update'
      readonly room: RoomView<P>
      readonly game: V | null
      /** Eventos públicos da transição, para animar e mostrar a última jogada. */
      readonly events: readonly E[]
      readonly by: SeatId | null
    }
  | { readonly type: 'notice'; readonly notice: Notice }
  /** A sala acabou (a mesa fechou ou todos saíram); a conexão fecha em seguida. */
  | { readonly type: 'closed'; readonly reason: ClosedReason }
  | { readonly type: 'error'; readonly code: string; readonly detail?: string }

/** Campos que alguma mensagem usa; tudo `unknown` até ser conferido. */
interface RawMessage {
  readonly type?: unknown
  readonly token?: unknown
  readonly name?: unknown
  readonly seat?: unknown
  readonly team?: unknown
  readonly locale?: unknown
  readonly action?: unknown
  readonly swapTeams?: unknown
}

const isObject = (v: unknown): v is RawMessage =>
  typeof v === 'object' && v !== null && !Array.isArray(v)
const shortText = (v: unknown, max: number): v is string => typeof v === 'string' && v.length <= max
const isLocale = (v: unknown): v is NameLocale => v === 'pt-BR' || v === 'en'

/** Valida uma mensagem recebida; null se for inválida (é descartada). */
export function parseClientMessage(raw: string): ClientMessage | null {
  if (raw.length > MAX_MESSAGE_BYTES) return null
  let v: unknown
  try {
    v = JSON.parse(raw)
  } catch {
    return null
  }
  if (!isObject(v)) return null
  switch (v.type) {
    case 'hello': {
      if (v.token !== undefined && !shortText(v.token, 128)) return null
      if (v.name !== undefined && !shortText(v.name, 64)) return null
      return {
        type: 'hello',
        ...(typeof v.token === 'string' ? { token: v.token } : {}),
        ...(typeof v.name === 'string' ? { name: v.name } : {}),
      }
    }
    case 'set-name':
      return shortText(v.name, 64) ? { type: 'set-name', name: v.name } : null
    case 'set-team':
      return shortText(v.seat, 16) ? { type: 'set-team', seat: v.seat, team: v.team } : null
    case 'add-bot':
      return isLocale(v.locale) ? { type: 'add-bot', team: v.team, locale: v.locale } : null
    case 'remove-seat':
      return shortText(v.seat, 16) ? { type: 'remove-seat', seat: v.seat } : null
    case 'rename-seat':
      return shortText(v.seat, 16) && isLocale(v.locale)
        ? { type: 'rename-seat', seat: v.seat, locale: v.locale }
        : null
    case 'action':
      return { type: 'action', action: v.action }
    case 'rematch':
      return typeof v.swapTeams === 'boolean' ? { type: 'rematch', swapTeams: v.swapTeams } : null
    case 'start':
    case 'back-to-lobby':
    case 'end-game':
    case 'close-room':
    case 'resync':
    case 'leave':
      return { type: v.type }
    default:
      return null
  }
}

/**
 * Limite de mensagens por janela de tempo (por conexão). Em memória, melhor esforço: zera se
 * a sala hibernar.
 */
export class RateLimiter {
  private readonly counters = new Map<string, { count: number; start: number }>()
  private readonly limit: number
  private readonly windowMs: number

  constructor(limit: number, windowMs: number) {
    this.limit = limit
    this.windowMs = windowMs
  }

  allow(key: string, now: number): boolean {
    const entry = this.counters.get(key)
    if (entry === undefined || now - entry.start >= this.windowMs) {
      this.counters.set(key, { count: 1, start: now })
      if (this.counters.size > 1000) {
        for (const [k, e] of this.counters)
          if (now - e.start >= this.windowMs) this.counters.delete(k)
      }
      return true
    }
    entry.count += 1
    return entry.count <= this.limit
  }
}
