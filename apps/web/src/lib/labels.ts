import { TEAM_SHORT_KEY, stampName, type Locale, type MessageKey } from '@five-weave/content'
import {
  coordOf,
  patchKind,
  type PatchCounts,
  type PatchId,
  type Seat,
  type SeatId,
} from '@five-weave/engine'
import type { LastAction } from './types.ts'

type Translate = (key: MessageKey, params?: Readonly<Record<string, string | number>>) => string

/** Nome do retalho: "Estrela Azul", "Agulha", "Tesoura". */
export function patchLabel(
  patchId: PatchId,
  counts: PatchCounts,
  locale: Locale,
  t: Translate,
): string {
  const kind = patchKind(patchId, counts)
  if (kind === null) return '?'
  if (kind.kind === 'stamp') return stampName(kind.stamp, locale)
  return t(kind.kind === 'needle' ? 'needle' : 'scissors')
}

export const seatName = (seats: readonly Seat[], id: SeatId): string =>
  seats.find((s) => s.id === id)?.nickname ?? id

/** Texto da última jogada ("Ana pôs um botão Marfim em I5"). */
export function lastActionText(
  last: LastAction,
  seats: readonly Seat[],
  counts: PatchCounts,
  locale: Locale,
  t: Translate,
): string {
  const name = seatName(seats, last.seat)
  switch (last.kind) {
    case 'placed':
      return t('playPlaced', { name, team: t(TEAM_SHORT_KEY[last.team]), cell: coordOf(last.cell) })
    case 'cut':
      return t('playCut', { name, team: t(TEAM_SHORT_KEY[last.victim]), cell: coordOf(last.cell) })
    case 'swapped':
      return t('playSwapped', { name, patch: patchLabel(last.patchId, counts, locale, t) })
    case 'skipped':
      return t('playSkipped', { name })
  }
}
