import {
  isTassel,
  newSeams,
  type CellIndex,
  type RugLayout,
  type SeatView,
  type TeamId,
} from '@five-weave/engine'
import type { BotData } from '@five-weave/content'
import { WINDOWS, WINDOWS_OF_CELL } from './windows.ts'

/** Quantas casas de cada linha (e quantas Borlas) há em cada janela. */
interface WindowStats {
  readonly teams: Readonly<Record<TeamId, number>>
  readonly tassels: number
}

export interface BoardStats {
  readonly windows: readonly WindowStats[]
}

export function boardStats(view: SeatView, rug: RugLayout): BoardStats {
  return {
    windows: WINDOWS.map((cells) => {
      const teams: Record<TeamId, number> = { plum: 0, ivory: 0, graphite: 0 }
      let tassels = 0
      for (const cell of cells) {
        const owner = view.buttons[cell]
        if (owner !== null && owner !== undefined) teams[owner] += 1
        else if (isTassel(rug, cell)) tassels += 1
      }
      return { teams, tassels }
    }),
  }
}

/** Botões de linhas diferentes de `team` na janela. */
const othersThan = (w: WindowStats, team: TeamId): number =>
  (Object.keys(w.teams) as TeamId[]).reduce((sum, t) => (t === team ? sum : sum + w.teams[t]), 0)

export interface Weights {
  readonly ideal: BotData['ideal']
  /** Considera as ameaças adversárias (o bot casual às vezes esquece). */
  readonly defend: boolean
  /** Aplica o custo de gastar Agulha/Tesoura (o bot casual às vezes esquece). */
  readonly saveSpecials: boolean
}

const weightAt = (list: readonly number[], index: number): number => list[index] ?? 0

/**
 * Valor de pôr um botão da linha `team` em `cell` (retalho de estampa ou Agulha):
 * - ataque: em cada janela sem botão adversário, ganho de passar de n para n + 1 casas da
 *   linha (Borla conta); completar uma costura vale `seamBonus`;
 * - defesa: em cada janela que é só de uma linha adversária, valor de ocupá-la (quebra a
 *   janela dela), maior quanto mais cheia.
 */
export function placementScore(
  view: SeatView,
  rug: RugLayout,
  stats: BoardStats,
  team: TeamId,
  cell: CellIndex,
  weights: Weights,
): number {
  const { attackWeights, defenseWeights, seamBonus } = weights.ideal
  let score = 0
  for (const index of WINDOWS_OF_CELL[cell] ?? []) {
    const w = stats.windows[index]
    if (w === undefined) continue
    if (othersThan(w, team) === 0) {
      const n = w.teams[team] + w.tassels
      if (n + 1 < 5) score += weightAt(attackWeights, n + 1) - weightAt(attackWeights, n)
    }
    if (!weights.defend) continue
    for (const opponent of Object.keys(w.teams) as TeamId[]) {
      if (opponent === team || othersThan(w, opponent) > 0) continue
      score += weightAt(defenseWeights, w.teams[opponent] + w.tassels)
    }
  }
  // Costura de verdade (regra exata do motor, inclusive a de dividir no máximo 1 casa).
  const buttons = [...view.buttons]
  buttons[cell] = team
  if (newSeams(rug, buttons, view.seams, team, cell).length > 0) score += seamBonus
  return score
}

/**
 * Valor de cortar o botão em `cell` (de outra linha): desfaz janelas dela (como a defesa) e
 * libera janelas em que só esse botão impedia a própria linha.
 */
export function cutScore(
  view: SeatView,
  stats: BoardStats,
  team: TeamId,
  cell: CellIndex,
  weights: Weights,
): number {
  const victim = view.buttons[cell]
  if (victim === null || victim === undefined) return 0
  const { attackWeights, defenseWeights, unlockFactor } = weights.ideal
  let score = 0
  for (const index of WINDOWS_OF_CELL[cell] ?? []) {
    const w = stats.windows[index]
    if (w === undefined) continue
    if (othersThan(w, victim) === 0) {
      score += weightAt(defenseWeights, w.teams[victim] + w.tassels)
    }
    // Só o botão cortado atrapalhava a própria linha nesta janela.
    if (othersThan(w, team) === 1 && w.teams[victim] === 1) {
      score += unlockFactor * weightAt(attackWeights, w.teams[team] + w.tassels)
    }
  }
  return score
}
