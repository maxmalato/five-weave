import type { Formation, RulesData, TeamId } from './types.ts'

/** A formação dos dados para esta quantidade de assentos e de linhas, se existir. */
export function findFormation(
  rules: RulesData,
  players: number,
  teams: number,
): Formation | undefined {
  return rules.formations.find((f) => f.players === players && f.teams === teams)
}

/** A quantidade de assentos e de linhas forma uma partida válida? */
export const validFormation = (rules: RulesData, players: number, teams: number): boolean =>
  findFormation(rules, players, teams) !== undefined

/** Formações possíveis para esta quantidade de assentos (6 e 12 têm duas). */
export const formationsFor = (rules: RulesData, players: number): Formation[] =>
  rules.formations.filter((f) => f.players === players)

/**
 * Menor quantidade válida de assentos que comporta `players` pessoas (5 → 6, 7 → 8,
 * 11 → 12). Quantidades válidas ficam iguais. `null` quando não cabe em nenhuma formação.
 */
export function completeWithBots(rules: RulesData, players: number): number | null {
  const sizes = rules.formations.map((f) => f.players).filter((n) => n >= players)
  return sizes.length === 0 ? null : Math.min(...sizes)
}

/** Retalhos na mão para esta quantidade de assentos, ou `null` se não houver nos dados. */
export function handSizeFor(rules: RulesData, players: number): number | null {
  return rules.handSizeByPlayers[String(players)] ?? null
}

/** Costuras para vencer com esta quantidade de linhas (dos dados). */
export function seamsToWinFor(rules: RulesData, teams: number): 1 | 2 | null {
  return rules.formations.find((f) => f.teams === teams)?.seamsToWin ?? null
}

/** Linhas em jogo, na ordem dos dados (com 2 linhas: Ameixa e Marfim). */
export const teamsFor = (rules: RulesData, teams: number): TeamId[] =>
  rules.teamOrder.slice(0, teams)
