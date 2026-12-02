import type { GameEvent } from '@five-weave/engine'

/** Sons da mesa (só a TV toca; regras, seção 12: nenhuma informação passa só por som). */
export type SoundKind = 'start' | 'placed' | 'cut' | 'seam' | 'win' | 'draw'

/**
 * Quais sons uma jogada pede, na ordem. A costura substitui o som do botão posto (o arpejo já
 * marca a jogada), e o fim da partida vem por último.
 */
export function soundsFor(events: readonly GameEvent[]): SoundKind[] {
  const out: SoundKind[] = []
  const seam = events.some((e) => e.type === 'seam-formed')
  for (const event of events) {
    switch (event.type) {
      case 'game-started':
        out.push('start')
        break
      case 'button-placed':
        if (!seam) out.push('placed')
        break
      case 'button-cut':
        out.push('cut')
        break
      case 'seam-formed':
        if (!out.includes('seam')) out.push('seam')
        break
      case 'game-finished':
        out.push(event.result.kind === 'draw' ? 'draw' : 'win')
        break
      default:
        break
    }
  }
  return out
}
