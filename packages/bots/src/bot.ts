import {
  nextInt,
  patchKind,
  type Action,
  type CellIndex,
  type PatchId,
  type RngState,
  type RugLayout,
  type SeatView,
  type TeamId,
} from '@five-weave/engine'
import type { BotData } from '@five-weave/content'
import { boardStats, cutScore, placementScore, type Weights } from './evaluate.ts'

/** Políticas de bot (spec, seção 9). */
export type BotPolicy = 'ideal' | 'casual' | 'random'

export interface BotContext {
  /** O tapete da partida (público). Deve ser o de `view.rugId`. */
  readonly rug: RugLayout
  readonly data: BotData
  /** Sorteios do próprio bot (desempate e defeitos do casual). */
  readonly rng: RngState
}

export interface BotDecision {
  readonly action: Action
  readonly rng: RngState
}

function draw(rng: RngState, max: number): [number, RngState] {
  const drawn = nextInt(rng, max)
  return [drawn.value, drawn.rng]
}

/** Chance `rate` (0 a 1), com o PRNG do bot. */
function chance(rng: RngState, rate: number): [boolean, RngState] {
  if (rate <= 0) return [false, rng]
  const [roll, next] = draw(rng, 1_000_000)
  return [roll < rate * 1_000_000, next]
}

/** Todas as jogadas (sem troca) que a visão oferece. */
function playActions(view: SeatView): Action[] {
  const actions: Action[] = []
  for (const patch of view.legal.patches) {
    const kind = patchKind(patch.patchId, view.patchCounts)
    for (const cell of patch.cells) {
      if (kind?.kind === 'stamp') actions.push({ type: 'play-stamp', patchId: patch.patchId, cell })
      if (kind?.kind === 'needle')
        actions.push({ type: 'play-needle', patchId: patch.patchId, cell })
      if (kind?.kind === 'scissors') actions.push({ type: 'cut', patchId: patch.patchId, cell })
    }
  }
  return actions
}

/**
 * Retalho sem casa para trocar (só 1 por turno). Prefere estampa (só volta a ter casa se uma
 * Tesoura liberar a casa) a Agulha e Tesoura (que podem voltar a ter casa sozinhas).
 */
function swapChoice(view: SeatView): PatchId | null {
  if (!view.legal.canSwap) return null
  const dead = view.legal.patches.filter((p) => p.dead)
  const stamp = dead.find((p) => patchKind(p.patchId, view.patchCounts)?.kind === 'stamp')
  return (stamp ?? dead[0])?.patchId ?? null
}

function teamOfMe(view: SeatView): TeamId {
  const seat = view.seats.find((s) => s.id === view.me)
  if (seat === undefined) throw new Error('Assento desconhecido.')
  return seat.team
}

/** Melhor jogada pela heurística de uma jogada; empates sorteados com o PRNG do bot. */
function bestAction(
  view: SeatView,
  rug: RugLayout,
  actions: readonly Action[],
  weights: Weights,
  rng: RngState,
): BotDecision {
  const team = teamOfMe(view)
  const stats = boardStats(view, rug)
  let best: Action[] = []
  let bestScore = -Infinity
  for (const action of actions) {
    if (action.type === 'swap') continue
    const cell: CellIndex = action.cell
    let score =
      action.type === 'cut'
        ? cutScore(view, stats, team, cell, weights)
        : placementScore(view, rug, stats, team, cell, weights)
    if (weights.saveSpecials && action.type !== 'play-stamp') score -= weights.ideal.specialPenalty
    if (score > bestScore + 1e-9) {
      bestScore = score
      best = [action]
    } else if (Math.abs(score - bestScore) <= 1e-9) {
      best.push(action)
    }
  }
  const [index, next] = draw(rng, best.length)
  const action = best[index]
  if (action === undefined) throw new Error('Nenhuma jogada para escolher.')
  return { action, rng: next }
}

/**
 * Decide a ação do bot. Função pura: recebe SÓ a visão do próprio assento (nunca o estado
 * completo, mãos alheias ou a ordem do saco) e devolve a ação e o novo estado do PRNG do bot.
 * Mesma visão, mesmos dados e mesmo PRNG → mesma decisão.
 *
 * - `random`: troca o retalho sem casa, senão escolhe uma jogada ao acaso.
 * - `ideal`: troca o retalho sem casa, senão a melhor jogada pela heurística (ataque, defesa e
 *   economia de Agulha/Tesoura; pesos em `data.ideal`).
 * - `casual`: o ideal com defeitos (`data.casual`): às vezes erra (joga ao acaso), às vezes
 *   ignora as ameaças, às vezes gasta especiais à toa.
 *
 * Os bots não dão dicas: só escolhem a própria ação.
 */
export function botMove(view: SeatView, policy: BotPolicy, ctx: BotContext): BotDecision {
  if (ctx.rug.id !== view.rugId) throw new Error('O tapete não é o da partida.')
  let rng = ctx.rng
  const swap = swapChoice(view)
  if (swap !== null) return { action: { type: 'swap', patchId: swap }, rng }

  const actions = playActions(view)
  if (actions.length === 0) throw new Error('Sem jogada possível (o motor pula o turno).')

  if (policy === 'random') {
    const [index, next] = draw(rng, actions.length)
    const action = actions[index]
    if (action === undefined) throw new Error('índice inválido')
    return { action, rng: next }
  }

  let weights: Weights = { ideal: ctx.data.ideal, defend: true, saveSpecials: true }
  if (policy === 'casual') {
    const { mistakeRate, ignoreThreatRate, wasteSpecialRate } = ctx.data.casual
    let mistake: boolean
    ;[mistake, rng] = chance(rng, mistakeRate)
    if (mistake) {
      const [index, next] = draw(rng, actions.length)
      const action = actions[index]
      if (action === undefined) throw new Error('índice inválido')
      return { action, rng: next }
    }
    let ignore: boolean
    let waste: boolean
    ;[ignore, rng] = chance(rng, ignoreThreatRate)
    ;[waste, rng] = chance(rng, wasteSpecialRate)
    weights = { ...weights, defend: !ignore, saveSpecials: !waste }
  }
  return bestAction(view, ctx.rug, actions, weights, rng)
}
