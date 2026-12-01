/**
 * Motor de regras do jogo (`five-weave`).
 *
 * TypeScript puro: sem I/O, sem APIs de navegador ou da Cloudflare, sem `Date` e sem
 * `Math.random` (aleatoriedade só por PRNG com semente). O ESLint e o `tsconfig` (sem a lib
 * DOM) garantem essas fronteiras.
 */
export * from './constants.ts'
export * from './coords.ts'
export * from './formation.ts'
export * from './patches.ts'
export * from './rng.ts'
export * from './rug.ts'
export type * from './types.ts'
export * from './game.ts'
export * from './moves.ts'
export * from './seams.ts'
export * from './views.ts'
