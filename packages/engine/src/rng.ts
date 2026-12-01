/**
 * Gerador de números pseudoaleatórios com semente (sfc32, semeado por splitmix32).
 *
 * Todas as funções são puras: recebem um estado e devolvem o valor e o NOVO estado; nada é
 * mutado. A semente e o estado nunca saem do motor/servidor (informação escondida).
 */

/** Estado do sfc32: quatro inteiros de 32 bits sem sinal. */
export interface RngState {
  readonly a: number
  readonly b: number
  readonly c: number
  readonly d: number
}

export interface Drawn<T> {
  readonly value: T
  readonly rng: RngState
}

/** splitmix32: espalha a semente nos 4 números do estado inicial. */
function splitmix32(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x9e3779b9) >>> 0
    let z = state
    z = Math.imul(z ^ (z >>> 16), 0x85ebca6b) >>> 0
    z = Math.imul(z ^ (z >>> 13), 0xc2b2ae35) >>> 0
    return (z ^ (z >>> 16)) >>> 0
  }
}

/** Cria o estado a partir de uma semente inteira (normalizada para 32 bits sem sinal). */
export function createRng(seed: number): RngState {
  if (!Number.isInteger(seed)) throw new RangeError('A semente deve ser um número inteiro.')
  const next = splitmix32(seed)
  let rng: RngState = { a: next(), b: next(), c: next(), d: next() }
  // Descarta as primeiras saídas para misturar bem o estado (prática comum do sfc32).
  for (let i = 0; i < 12; i++) rng = nextUint32(rng).rng
  return rng
}

/** Próximo inteiro de 32 bits sem sinal. */
export function nextUint32(rng: RngState): Drawn<number> {
  let { a, b, c, d } = rng
  const t = (((a + b) >>> 0) + d) >>> 0
  d = (d + 1) >>> 0
  a = (b ^ (b >>> 9)) >>> 0
  b = (c + (c << 3)) >>> 0
  c = ((c << 21) | (c >>> 11)) >>> 0
  c = (c + t) >>> 0
  return { value: t, rng: { a, b, c, d } }
}

/** Inteiro uniforme em [0, max), sem viés (amostragem por rejeição). */
export function nextInt(rng: RngState, max: number): Drawn<number> {
  if (!Number.isInteger(max) || max <= 0 || max > 0x100000000) {
    throw new RangeError('max deve ser um inteiro entre 1 e 2^32.')
  }
  const limit = 0x100000000 - (0x100000000 % max)
  let current = rng
  for (;;) {
    const drawn = nextUint32(current)
    current = drawn.rng
    if (drawn.value < limit) return { value: drawn.value % max, rng: current }
  }
}

/** Embaralhamento de Fisher–Yates. Devolve uma cópia; a lista recebida não muda. */
export function shuffle<T>(rng: RngState, items: readonly T[]): Drawn<T[]> {
  const result = [...items]
  let current = rng
  for (let i = result.length - 1; i > 0; i--) {
    const drawn = nextInt(current, i + 1)
    current = drawn.rng
    const j = drawn.value
    const temp = result[i] as T
    result[i] = result[j] as T
    result[j] = temp
  }
  return { value: result, rng: current }
}
