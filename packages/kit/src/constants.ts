/** Constantes das salas (spec, seção 8; regras, seção 13). */

/** Sala apagada depois de 12 h sem atividade. Os nomes somem com ela. */
export const ROOM_TTL_MS = 12 * 60 * 60 * 1000

/** Mensagens por conexão: 40 a cada 10 s. Acima disso, a mensagem é recusada. */
export const MESSAGE_LIMIT = { count: 40, windowMs: 10_000 } as const

/** Mensagem maior que isso é descartada sem ser lida. */
export const MAX_MESSAGE_BYTES = 4096

/** Tempos de bot e desconexão (configuráveis no servidor; os testes usam valores curtos). */
export interface RoomTimings {
  /** Espera na vez de quem caiu antes de o bot assumir (regras, seção 8: cerca de 20 s). */
  readonly takeoverMs: number
  /** Intervalo antes de cada jogada de bot, para a mesa e os celulares acompanharem. */
  readonly botStepMs: number
}

export const DEFAULT_TIMINGS: RoomTimings = { takeoverMs: 20_000, botStepMs: 900 }
