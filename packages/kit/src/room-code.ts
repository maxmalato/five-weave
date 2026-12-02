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

/** Bytes acima deste limite são descartados, para todos os caracteres terem a mesma chance. */
const BYTE_LIMIT = 256 - (256 % ROOM_CODE_ALPHABET.length)

/**
 * Código novo a partir de uma fonte de bytes aleatórios (0 a 255). O servidor usa
 * `crypto.getRandomValues`; o kit não tem aleatoriedade própria.
 */
export function newRoomCode(randomByte: () => number): string {
  let code = ''
  while (code.length < ROOM_CODE_LENGTH) {
    const byte = randomByte()
    if (byte < BYTE_LIMIT) code += ROOM_CODE_ALPHABET.charAt(byte % ROOM_CODE_ALPHABET.length)
  }
  return code
}

/** Código digitado → código normalizado (maiúsculas, sem espaços ou traços); null se inválido. */
export function normalizeRoomCode(input: string): string | null {
  const code = input.toUpperCase().replace(/[\s.·-]/g, '')
  if (code.length !== ROOM_CODE_LENGTH) return null
  for (const char of code) if (!ROOM_CODE_ALPHABET.includes(char)) return null
  return code
}
