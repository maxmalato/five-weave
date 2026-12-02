/**
 * Salas, assentos, reconexão, limites e modo mesa, agnóstico de jogo (só conhece
 * `GameDefinition`). Funções puras: o servidor guarda o registro, entrega as mensagens e
 * passa relógio, sementes e nomes sorteados.
 */
export * from './constants.ts'
export * from './definition.ts'
export * from './messages.ts'
export {
  ROOM_CODE_ALPHABET,
  ROOM_CODE_LENGTH,
  newRoomCode,
  normalizeRoomCode,
} from './room-code.ts'
export * from './room.ts'
export { TABLE_MIN_SCREEN_SIDE, canShowTable, type ScreenSize } from './table-screen.ts'
