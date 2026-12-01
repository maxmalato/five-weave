/**
 * Tipos do domínio (spec, seção 4). Nomes em inglês; glossário nas regras, seção 14.
 */
import type { HUES, SYMBOLS, TEAMS } from './constants.ts'
import type { RngState } from './rng.ts'

export type TeamId = (typeof TEAMS)[number]
export type SymbolId = (typeof SYMBOLS)[number]
export type HueId = (typeof HUES)[number]

/** 0..47 = symbolIndex * 4 + hueIndex. */
export type StampId = number
/** Uma peça física do saco. Ver `patchKind`. */
export type PatchId = number
/** 0..99 = row * 10 + col (row 0 = linha 1, col 0 = coluna A). */
export type CellIndex = number
export type SeatId = string

export type PatchKind =
  | { readonly kind: 'stamp'; readonly stamp: StampId }
  | { readonly kind: 'needle' }
  | { readonly kind: 'scissors' }

/** Disposição do tapete. Dado do `@five-weave/content`, gerado com semente registrada. */
export interface RugLayout {
  readonly id: string
  /** Semente usada pelo gerador (registro). */
  readonly seed: number
  /** 100 entradas; `null` = Borla (cantos). */
  readonly cells: readonly (StampId | null)[]
}

/**
 * Quantidade de retalhos. Os `PatchId` são derivados destes números: primeiro as cópias de
 * cada estampa (patchId = stamp * stampCopies + copy), depois as Agulhas, depois as Tesouras.
 */
export interface PatchCounts {
  readonly stampCopies: number
  readonly needles: number
  readonly scissors: number
}

export interface Formation {
  readonly players: number
  readonly teams: 2 | 3
  readonly seamsToWin: 1 | 2
}

/** Valores de regra que podem ser calibrados (spec, seção 7). Validados no content. */
export interface RulesData {
  readonly patchCounts: PatchCounts
  /** Chave = quantidade de assentos (como texto, por ser JSON). */
  readonly handSizeByPlayers: Readonly<Record<string, number>>
  readonly formations: readonly Formation[]
  readonly teamOrder: readonly TeamId[]
}

export interface Seat {
  readonly id: SeatId
  readonly team: TeamId
  readonly kind: 'human' | 'bot'
  readonly nickname: string
}

export interface GameConfig {
  /** Já na ordem de jogo (alternada entre as linhas). */
  readonly seats: readonly Seat[]
  readonly teams: 2 | 3
  readonly rugId: string
  /** Quem começa (revanche). Sem valor, o motor sorteia. */
  readonly first?: SeatId
}

/** Dados resolvidos pelo chamador (servidor, sandbox, simulação) a partir do content. */
export interface GameData {
  readonly rules: RulesData
  readonly rug: RugLayout
}

export interface Seam {
  readonly team: TeamId
  /** Exatamente 5 casas em reta (botões da linha ou Borla), da mais perto do topo/esquerda. */
  readonly cells: readonly CellIndex[]
}

export type GameResult = { readonly kind: 'win'; readonly team: TeamId } | { readonly kind: 'draw' }

export interface GameState {
  readonly config: GameConfig
  /** O tapete em uso (cópia do dado, para o estado ser autossuficiente). */
  readonly rug: RugLayout
  readonly patchCounts: PatchCounts
  /** Linhas em jogo, na ordem dos dados. */
  readonly teams: readonly TeamId[]
  readonly seamsToWin: 1 | 2
  readonly handSize: number
  /** 100 entradas. */
  readonly buttons: readonly (TeamId | null)[]
  /** Costuras feitas; nunca diminuem. */
  readonly seams: readonly Seam[]
  /** Ordem ESCONDIDA. O fim da lista é o topo (próximo a sair). */
  readonly bag: readonly PatchId[]
  /** Público; o último é o mais recente. */
  readonly basket: readonly PatchId[]
  /** ESCONDIDO: cada mão só vai para o próprio assento. */
  readonly hands: Readonly<Record<SeatId, readonly PatchId[]>>
  readonly current: SeatId
  /** Já trocou neste turno. */
  readonly swapped: boolean
  readonly consecutiveSkips: number
  readonly turn: number
  readonly status: 'playing' | 'finished'
  readonly result: GameResult | null
  /** ESCONDIDO: estado do PRNG. */
  readonly rng: RngState
}

export type Action =
  | { readonly type: 'swap'; readonly patchId: PatchId }
  | { readonly type: 'play-stamp'; readonly patchId: PatchId; readonly cell: CellIndex }
  | { readonly type: 'play-needle'; readonly patchId: PatchId; readonly cell: CellIndex }
  | { readonly type: 'cut'; readonly patchId: PatchId; readonly cell: CellIndex }

/** Contexto da ação: quem a enviou (o servidor confere com `actorsOf`). */
export interface Ctx {
  readonly seat: SeatId
}

/** Eventos são SEMPRE públicos: podem ir para a mesa e para todos os celulares. */
export type GameEvent =
  | { readonly type: 'game-started'; readonly first: SeatId }
  | { readonly type: 'patch-swapped'; readonly seat: SeatId; readonly patchId: PatchId }
  | {
      readonly type: 'button-placed'
      readonly seat: SeatId
      readonly team: TeamId
      readonly cell: CellIndex
      readonly patchId: PatchId
    }
  | {
      readonly type: 'button-cut'
      readonly seat: SeatId
      readonly victim: TeamId
      readonly cell: CellIndex
      readonly patchId: PatchId
    }
  | {
      readonly type: 'seam-formed'
      readonly team: TeamId
      readonly cells: readonly CellIndex[]
      readonly seams: number
    }
  /** Só a quantidade, nunca quais retalhos. */
  | { readonly type: 'hand-refilled'; readonly seat: SeatId; readonly count: number }
  | { readonly type: 'bag-reshuffled'; readonly size: number }
  | { readonly type: 'turn-skipped'; readonly seat: SeatId }
  | { readonly type: 'turn-passed'; readonly next: SeatId }
  | { readonly type: 'game-finished'; readonly result: GameResult }

export type RejectReason =
  | 'game-over'
  | 'not-your-turn'
  | 'invalid-action'
  | 'patch-not-in-hand'
  | 'wrong-patch-kind'
  | 'cell-not-allowed'
  | 'swap-already-used'
  | 'patch-not-dead'
  | 'nothing-to-draw'

export type TransitionResult =
  | { readonly ok: true; readonly state: GameState; readonly events: readonly GameEvent[] }
  | { readonly ok: false; readonly reason: RejectReason }

export type NewGameReason =
  'invalid-formation' | 'invalid-seats' | 'invalid-rug' | 'rug-mismatch' | 'not-enough-patches'

export type NewGameResult =
  | { readonly ok: true; readonly state: GameState; readonly events: readonly GameEvent[] }
  | { readonly ok: false; readonly reason: NewGameReason }

/** Jogadas possíveis de um retalho da própria mão. */
export interface LegalPatch {
  readonly patchId: PatchId
  readonly cells: readonly CellIndex[]
  /** "Retalho sem casa": nenhuma casa jogável. */
  readonly dead: boolean
}

export interface LegalMoves {
  readonly patches: readonly LegalPatch[]
  readonly canSwap: boolean
}

/** O que todos podem ver (spec, 4.1). Nunca contém mãos, ordem do saco ou semente. */
export interface PublicView {
  readonly rugId: string
  readonly seats: readonly Seat[]
  readonly seamsToWin: 1 | 2
  readonly buttons: readonly (TeamId | null)[]
  readonly basket: readonly PatchId[]
  readonly bagCount: number
  readonly handCounts: Readonly<Record<SeatId, number>>
  readonly current: SeatId
  readonly swapped: boolean
  readonly turn: number
  readonly seams: readonly Seam[]
  /** Casas com botão travado (derivado das costuras). */
  readonly locked: readonly CellIndex[]
  /** Maior fila de cada linha em jogo (só para exibir). */
  readonly longestRun: Readonly<Partial<Record<TeamId, number>>>
  readonly status: GameState['status']
  readonly result: GameResult | null
}

/** Visão da mesa: sem nenhuma mão. */
export interface TableView extends PublicView {
  readonly viewer: 'table'
}

/** Visão de um assento: só a própria mão. */
export interface SeatView extends PublicView {
  readonly viewer: 'seat'
  readonly me: SeatId
  readonly hand: readonly PatchId[]
  readonly legal: LegalMoves
}
