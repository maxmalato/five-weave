import type { RulesData, Seat, TeamId } from './types.ts'

/** Menor total de assentos: 3 linhas × o mínimo por linha (3). */
export const minPlayers = (rules: RulesData): number => rules.teamOrder.length * rules.teamSize.min

/** Maior total de assentos: 3 linhas × o máximo por linha (12). */
export const maxPlayers = (rules: RulesData): number => rules.teamOrder.length * rules.teamSize.max

/** Assentos de cada linha, na ordem dos dados. */
export function teamCounts(rules: RulesData, seats: readonly Seat[]): number[] {
  return rules.teamOrder.map((team) => seats.filter((s) => s.team === team).length)
}

/**
 * As linhas formam uma partida válida? Sempre as 3 linhas, cada uma com o mínimo e o máximo
 * de assentos dos dados (1 a 4), e um tamanho de mão para o total de assentos.
 */
export function validTeams(rules: RulesData, counts: readonly number[]): boolean {
  if (counts.length !== rules.teamOrder.length) return false
  const { min, max } = rules.teamSize
  if (!counts.every((n) => Number.isInteger(n) && n >= min && n <= max)) return false
  return (
    handSizeFor(
      rules,
      counts.reduce((a, b) => a + b, 0),
    ) !== null
  )
}

/** Bots necessários para chegar ao mínimo de assentos (com 1 pessoa: 2 bots). */
export const botsNeeded = (rules: RulesData, humans: number): number =>
  Math.max(0, minPlayers(rules) - humans)

/** Retalhos na mão para este total de assentos, ou `null` se não houver nos dados. */
export function handSizeFor(rules: RulesData, players: number): number | null {
  return rules.handSizeByPlayers[String(players)] ?? null
}

/**
 * Retalhos na mão de cada assento: o tamanho pelo total de jogadores mais o bônus pelo
 * tamanho da linha do assento (dos dados). `null` se faltar o tamanho para esse total.
 */
export function handSizesFor(
  rules: RulesData,
  seats: readonly Seat[],
): Record<string, number> | null {
  const base = handSizeFor(rules, seats.length)
  if (base === null) return null
  return Object.fromEntries(
    seats.map((seat) => {
      const teamSize = seats.filter((s) => s.team === seat.team).length
      return [seat.id, base + (rules.handBonusByTeamSize[String(teamSize)] ?? 0)]
    }),
  )
}

/** Membros da linha, na ordem do revezamento. */
export const membersOf = (seats: readonly Seat[], team: TeamId): Seat[] =>
  seats.filter((s) => s.team === team)
