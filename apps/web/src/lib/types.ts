import type { CellIndex, PatchId, SeatId, TeamId } from '@five-weave/engine'

/** Última jogada mostrada na mesa e no celular (vem dos eventos públicos). */
export type LastAction =
  | {
      readonly kind: 'placed'
      readonly seat: SeatId
      readonly team: TeamId
      readonly cell: CellIndex
    }
  | {
      readonly kind: 'cut'
      readonly seat: SeatId
      readonly victim: TeamId
      readonly cell: CellIndex
    }
  | { readonly kind: 'swapped'; readonly seat: SeatId; readonly patchId: PatchId }
  | { readonly kind: 'skipped'; readonly seat: SeatId }

/** Aviso curto (mesa e celular). */
export interface Toast {
  readonly id: number
  readonly text: string
}

/** Assento no lobby (antes da partida). */
export interface LobbySeat {
  readonly id: SeatId
  readonly team: TeamId
  readonly kind: 'human' | 'bot'
  readonly name: string
  readonly joined: boolean
  readonly host: boolean
  /** A pessoa caiu no lobby (o anfitrião pode tirá-la para começar). */
  readonly away?: boolean
}
