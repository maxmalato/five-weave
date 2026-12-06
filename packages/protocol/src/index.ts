/**
 * Mensagens entre cliente e servidor deste jogo (spec, seção 8). O envelope é o do `kit`;
 * aqui ficam os tipos do jogo e a validação das ações que chegam dos celulares.
 *
 * Regra de ouro: o servidor só envia o resultado de `viewFor`. A mesa nunca recebe mão
 * nenhuma, e cada celular só recebe a própria mão. Eventos são sempre públicos.
 */
import {
  CELL_COUNT,
  TEAMS,
  type Action,
  type GameEvent,
  type SeatView,
  type TableView,
  type TeamId,
} from '@five-weave/engine'
import type { ClientMessage, Notice, RoomView, ServerMessage } from '@five-weave/kit'
import * as z from 'zod/mini'

/** Muda quando uma mensagem muda de formato (o cliente e o servidor precisam concordar). */
export const PROTOCOL_VERSION = 1

/** A visão de partida que cada aparelho recebe: a da mesa ou a do próprio assento. */
export type GameView = TableView | SeatView
export type FiveWeaveRoomView = RoomView<TeamId>
export type FiveWeaveServerMessage = ServerMessage<GameView, GameEvent, TeamId>
export type { ClientMessage, Notice }

/**
 * Dois modos de sala:
 * - `table`: a tela grande é a mesa (o tapete) e os celulares são as mãos;
 * - `online`: cada pessoa joga no próprio aparelho, que mostra o tapete e a própria mão.
 */
export type RoomMode = 'table' | 'online'

/** POST /api/rooms { mode }: no modo mesa, a mesa recebe o token dela (só ela conhece). */
export interface CreateRoomResponse {
  readonly code: string
  readonly mode: RoomMode
  /** Só no modo mesa; no online, quem cria entra como a primeira pessoa (anfitriã). */
  readonly tableToken: string | null
}

/** Modo pedido ao criar a sala; o que não for "online" vira mesa (o padrão de antes). */
export const parseRoomMode = (raw: unknown): RoomMode => (raw === 'online' ? 'online' : 'table')

/** GET /api/rooms/CÓDIGO: resumo para a tela "Entrar" (sem nomes nem partida). */
export interface RoomInfo {
  readonly code: string
  readonly status: 'lobby' | 'playing' | 'over'
  readonly seats: number
  readonly maxSeats: number
  readonly mode: RoomMode
}

const patchId = z.int().check(z.minimum(0), z.maximum(999))
const cell = z.int().check(z.minimum(0), z.maximum(CELL_COUNT - 1))

const actionSchema = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('swap'), patchId }),
  z.strictObject({ type: z.literal('play-stamp'), patchId, cell }),
  z.strictObject({ type: z.literal('play-needle'), patchId, cell }),
  z.strictObject({ type: z.literal('cut'), patchId, cell }),
])

/** Ação que chega de um celular; null se o formato for inválido (a regra o motor confere). */
export function parseAction(raw: unknown): Action | null {
  const result = actionSchema.safeParse(raw)
  return result.success ? result.data : null
}

/** Linha que chega do lobby; null se não for uma das 3. */
export function parseTeam(raw: unknown): TeamId | null {
  return TEAMS.find((team) => team === raw) ?? null
}
