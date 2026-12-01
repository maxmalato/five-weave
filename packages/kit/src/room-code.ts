/**
 * Código da sala: sempre 6 caracteres, em qualquer versão do jogo (regras, seção 8).
 * Não há senha separada; o servidor limita as tentativas de entrada.
 */
export const ROOM_CODE_LENGTH = 6

/**
 * Maiúsculas e algarismos, sem os ambíguos 0/O e 1/I/L: 23 letras + 8 algarismos = 31
 * caracteres, ou 31^6 (cerca de 887 milhões) códigos possíveis.
 */
export const ROOM_CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
