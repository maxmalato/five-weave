/**
 * Bots: `botMove` com as políticas ideal, casual e aleatória. Funções puras que recebem só o
 * `SeatView` do próprio assento: nunca mãos alheias, ordem do saco ou semente.
 */
export { botMove, type BotContext, type BotDecision, type BotPolicy } from './bot.ts'
export { WINDOWS, WINDOWS_OF_CELL } from './windows.ts'
