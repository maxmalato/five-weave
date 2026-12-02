/**
 * Clientes de teste das salas, dentro do runtime dos Workers: guardam TODAS as mensagens
 * recebidas (para o teste de vazamento) e esperam por uma condição.
 */
import { exports } from 'cloudflare:workers'
import { patchKind, type Action, type SeatView } from '@five-weave/engine'
import type {
  CreateRoomResponse,
  FiveWeaveRoomView,
  FiveWeaveServerMessage,
  GameView,
} from '@five-weave/protocol'
import { expect } from 'vitest'

export type Message = FiveWeaveServerMessage
const base = 'https://example.com'
let ipCounter = 0

/** Cada teste usa um endereço diferente, para os limites de um não afetarem o outro. */
export const newIp = (): string => `198.51.100.${String((ipCounter++ % 250) + 1)}`

export async function api(path: string, init: RequestInit = {}, ip = newIp()): Promise<Response> {
  const headers = new Headers(init.headers)
  headers.set('CF-Connecting-IP', ip)
  return exports.default.fetch(`${base}${path}`, { ...init, headers })
}

export async function createRoom(ip = newIp()): Promise<CreateRoomResponse> {
  const response = await api('/api/rooms', { method: 'POST' }, ip)
  expect(response.status).toBe(201)
  return response.json<CreateRoomResponse>()
}

const describeMessage = (m: Message): string => {
  if (m.type === 'error') return `error:${m.code}${m.detail === undefined ? '' : `:${m.detail}`}`
  if (m.type === 'notice') return `notice:${m.notice.type}`
  if (m.type === 'state' || m.type === 'update')
    return `${m.type}[${m.room.status}/${m.game?.current ?? '-'}]`
  return m.type
}

export interface Client {
  readonly label: string
  readonly ws: WebSocket
  /** Todas as mensagens recebidas, em ordem (nunca consumidas). */
  readonly all: Message[]
  send(message: unknown): void
  /** Espera (e consome) a primeira mensagem nova que satisfaz a condição. */
  waitFor<T extends Message>(test: (m: Message) => m is T, timeout?: number): Promise<T>
  /** Espera até a visão MAIS RECENTE satisfazer a condição. */
  latest(
    test?: (room: FiveWeaveRoomView, game: GameView | null) => boolean,
    timeout?: number,
  ): Promise<{ room: FiveWeaveRoomView; game: GameView | null }>
  close(): void
}

export async function connect(code: string, label: string, ip = newIp()): Promise<Client> {
  const response = await api(`/api/rooms/${code}/ws`, { headers: { Upgrade: 'websocket' } }, ip)
  const ws = response.webSocket
  if (ws === null) throw new Error(`${label}: sem WebSocket (${String(response.status)})`)
  ws.accept()
  const all: Message[] = []
  let cursor = 0
  const pending: Message[] = []
  const waiters: (() => void)[] = []
  ws.addEventListener('message', (event) => {
    const message = JSON.parse(event.data as string) as Message
    all.push(message)
    pending.push(message)
    for (const wake of waiters.splice(0)) wake()
  })
  const nap = () =>
    new Promise<void>((resolve) => {
      waiters.push(resolve)
      setTimeout(resolve, 20)
    })
  return {
    label,
    ws,
    all,
    send: (message) => {
      ws.send(JSON.stringify(message))
    },
    async waitFor<T extends Message>(test: (m: Message) => m is T, timeout = 5000): Promise<T> {
      const deadline = Date.now() + timeout
      for (;;) {
        const index = pending.findIndex(test)
        if (index >= 0) {
          const [found] = pending.splice(0, index + 1).slice(-1)
          return found as T
        }
        if (Date.now() > deadline)
          throw new Error(`${label}: não chegou; recebidas: ${all.map(describeMessage).join(', ')}`)
        await nap()
      }
    },
    async latest(test = () => true, timeout = 5000) {
      const deadline = Date.now() + timeout
      for (;;) {
        for (let i = all.length - 1; i >= cursor; i--) {
          const m = all[i]
          if (m?.type === 'state' || m?.type === 'update') {
            if (test(m.room, m.game)) return { room: m.room, game: m.game }
            break
          }
        }
        if (Date.now() > deadline)
          throw new Error(
            `${label}: a sala não chegou ao estado esperado; recebidas: ${all.map(describeMessage).join(', ')}`,
          )
        await nap()
      }
    },
    close: () => {
      cursor = all.length
      ws.close(1000, 'teste')
    },
  }
}

export const isType =
  <K extends Message['type']>(type: K) =>
  (m: Message): m is Extract<Message, { type: K }> =>
    m.type === type

export const isError =
  (code: string) =>
  (m: Message): m is Extract<Message, { type: 'error' }> =>
    m.type === 'error' && m.code === code

export const isNotice =
  (type: string) =>
  (m: Message): m is Extract<Message, { type: 'notice' }> =>
    m.type === 'notice' && m.notice.type === type

/** Entra como pessoa nova; devolve o assento e o token. */
/** O valor existe (falha o teste se não existir). */
export function must<T>(value: T | null | undefined): T {
  if (value === null || value === undefined) throw new Error('valor ausente')
  return value
}

export async function join(client: Client, name: string): Promise<{ seat: string; token: string }> {
  client.send({ type: 'hello', name })
  const welcome = await client.waitFor(isType('welcome'))
  return { seat: welcome.seat, token: welcome.token }
}

/** Uma jogada legal qualquer, lida da visão do assento (como um celular faria). */
export function anyAction(view: SeatView): Action {
  for (const patch of view.legal.patches) {
    const cell = patch.cells[0]
    if (patch.dead || cell === undefined) continue
    const kind = patchKind(patch.patchId, view.patchCounts)?.kind
    if (kind === 'needle') return { type: 'play-needle', patchId: patch.patchId, cell }
    if (kind === 'scissors') return { type: 'cut', patchId: patch.patchId, cell }
    return { type: 'play-stamp', patchId: patch.patchId, cell }
  }
  const dead = view.legal.patches.find((p) => p.dead)
  if (view.legal.canSwap && dead !== undefined) return { type: 'swap', patchId: dead.patchId }
  throw new Error('sem jogada')
}
