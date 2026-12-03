import type { GameEvent, SeatId } from '@five-weave/engine'
import type { MessageKey } from '@five-weave/content'
import type { Notice } from '@five-weave/protocol'
import type { LastAction } from '../types.ts'

type Translate = (key: MessageKey, params?: Readonly<Record<string, string | number>>) => string

/**
 * Lê os eventos públicos de uma jogada: a última jogada mostrada na mesa e no celular e os
 * avisos curtos. Só desenha o que o servidor contou; não calcula regra.
 */
export function readEvents(
  events: readonly GameEvent[],
  previous: LastAction | null,
  nameOf: (seat: SeatId) => string,
  t: Translate,
): { last: LastAction | null; toasts: string[] } {
  let last = previous
  const toasts: string[] = []
  for (const event of events) {
    switch (event.type) {
      case 'game-started':
        last = null
        break
      case 'button-placed':
        last = { kind: 'placed', seat: event.seat, team: event.team, cell: event.cell }
        break
      case 'button-cut':
        last = { kind: 'cut', seat: event.seat, victim: event.victim, cell: event.cell }
        break
      case 'patch-swapped':
        last = { kind: 'swapped', seat: event.seat, patchId: event.patchId }
        break
      case 'turn-skipped':
        last = { kind: 'skipped', seat: event.seat }
        toasts.push(t('toastSkipped', { name: nameOf(event.seat) }))
        break
      case 'bag-reshuffled':
        toasts.push(t('toastBagReshuffled'))
        break
      default:
        break
    }
  }
  return { last, toasts }
}

/** Aviso da sala → texto curto (ou nada: "saiu" só vira aviso quando o bot assume). */
export function noticeText(
  notice: Notice,
  nameOf: (seat: SeatId) => string,
  t: Translate,
): string | null {
  switch (notice.type) {
    case 'bot-took-over':
      return t('toastBotTookOver', { name: nameOf(notice.seat) })
    case 'player-returned':
      return t('toastPlayerReturned', { name: nameOf(notice.seat) })
    case 'table-away':
      return t('toastTableAway')
    case 'table-back':
      return t('toastTableBack')
    case 'game-ended':
      return t('toastGameEnded', { name: nameOf(notice.by) })
    case 'player-away':
      return null
  }
}
