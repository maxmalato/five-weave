/**
 * Constantes fechadas do jogo (regras, seções 2 e 3). Valores marcados como "(inicial)" nas
 * regras NÃO ficam aqui: vivem nos dados validados do `@five-weave/content`.
 */

/** Lado do tapete: 10 × 10 casas. */
export const RUG_SIZE = 10
export const CELL_COUNT = RUG_SIZE * RUG_SIZE

/** Uma costura tem exatamente 5 casas em fila. */
export const SEAM_LENGTH = 5

/** Os 12 símbolos, na ordem dos índices (StampId = symbolIndex * 4 + hueIndex). */
export const SYMBOLS = [
  'circle',
  'square',
  'triangle',
  'diamond',
  'pentagon',
  'hexagon',
  'octagon',
  'cross',
  'star',
  'sparkle',
  'chevron',
  'heart',
] as const

/** As 4 cores dos símbolos, na ordem dos índices. */
export const HUES = ['red', 'blue', 'yellow', 'green'] as const

/** 12 símbolos × 4 cores. */
export const STAMP_COUNT = SYMBOLS.length * HUES.length

/** As linhas (equipes) possíveis. A ordem de uso vem dos dados (`teamOrder`). */
export const TEAMS = ['plum', 'ivory', 'graphite'] as const

/** Letras das colunas (A a J). As linhas vão de 1 a 10, de cima para baixo. */
export const COLUMN_LETTERS = 'ABCDEFGHIJ'

/** As 4 direções de uma fila: horizontal, vertical e as duas diagonais. [dLinha, dColuna]. */
export const DIRECTIONS = [
  [0, 1],
  [1, 0],
  [1, 1],
  [1, -1],
] as const

/** Distância mínima (Chebyshev) entre as 2 casas da mesma estampa (regras, 3.3). */
export const MIN_STAMP_DISTANCE = 3
