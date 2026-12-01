/**
 * Nome do jogador (regras, seção 13): o único texto livre do jogo. Até 10 caracteres, só
 * letras latinas (com acento), números e espaço. A interface e o servidor usam a mesma regra;
 * o servidor também aplica o filtro de palavras impróprias (Etapa 4).
 */
export const PLAYER_NAME_MAX = 10

const LETTER_OR_DIGIT = 'A-Za-z0-9\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u00FF'
const NAME = new RegExp(`^[${LETTER_OR_DIGIT}][${LETTER_OR_DIGIT} ]*$`)

/** Nome limpo (espaços extras removidos) ou `null` se não seguir a regra. */
export function cleanPlayerName(text: string): string | null {
  const name = text.trim().replace(/\s+/g, ' ')
  return name.length > 0 && name.length <= PLAYER_NAME_MAX && NAME.test(name) ? name : null
}
