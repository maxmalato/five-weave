import type { Scenario, Sizes } from './run-game.ts'

const ideal = (sizes: Sizes): Scenario => ({
  id: `ideal-${sizes.join('-')}`,
  sizes,
  lineup: { kind: 'all', policy: 'ideal' },
})

/** Formações medidas: iguais e desiguais (regras, seção 9, e ponto 19). */
export const FORMATIONS: readonly Sizes[] = [
  [1, 1, 1],
  [2, 1, 1],
  [2, 2, 1],
  [2, 2, 2],
  [3, 1, 1],
  [3, 2, 1],
  [3, 3, 1],
  [3, 3, 3],
  [4, 1, 1],
  [4, 2, 1],
  [4, 2, 2],
  [4, 4, 1],
  [4, 4, 4],
]

export const SCENARIOS: readonly Scenario[] = [
  ...FORMATIONS.map(ideal),
  // Habilidade: 1 linha ideal contra 2 aleatórias (a linha ideal gira a cada partida).
  { id: 'skill-1-1-1', sizes: [1, 1, 1], lineup: { kind: 'hero', hero: 'ideal', rest: 'random' } },
  // Referência mais parecida com pessoas jogando.
  { id: 'casual-1-1-1', sizes: [1, 1, 1], lineup: { kind: 'all', policy: 'casual' } },
  { id: 'casual-2-2-2', sizes: [2, 2, 2], lineup: { kind: 'all', policy: 'casual' } },
]

/** Cenários da checagem reduzida na CI. */
export const CI_SCENARIOS: readonly string[] = ['ideal-1-1-1', 'ideal-2-2-1', 'skill-1-1-1']

export const isEqualFormation = (sizes: Sizes): boolean =>
  sizes[0] === sizes[1] && sizes[1] === sizes[2]
