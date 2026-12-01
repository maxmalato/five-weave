import {
  hueOf,
  symbolOf,
  type HueId,
  type StampId,
  type SymbolId,
  type TeamId,
} from '@five-weave/engine'
import type { Locale, MessageKey } from './messages.ts'

/** Nome de cada símbolo e o gênero em PT-BR (para a cor concordar). */
const SYMBOL_NAMES: Readonly<Record<SymbolId, { pt: string; gender: 'm' | 'f'; en: string }>> = {
  circle: { pt: 'Círculo', gender: 'm', en: 'Circle' },
  square: { pt: 'Quadrado', gender: 'm', en: 'Square' },
  triangle: { pt: 'Triângulo', gender: 'm', en: 'Triangle' },
  diamond: { pt: 'Losango', gender: 'm', en: 'Diamond' },
  pentagon: { pt: 'Pentágono', gender: 'm', en: 'Pentagon' },
  hexagon: { pt: 'Hexágono', gender: 'm', en: 'Hexagon' },
  octagon: { pt: 'Octógono', gender: 'm', en: 'Octagon' },
  cross: { pt: 'Cruz', gender: 'f', en: 'Cross' },
  star: { pt: 'Estrela', gender: 'f', en: 'Star' },
  sparkle: { pt: 'Brilho', gender: 'm', en: 'Sparkle' },
  chevron: { pt: 'Seta', gender: 'f', en: 'Arrow' },
  heart: { pt: 'Coração', gender: 'm', en: 'Heart' },
}

const HUE_NAMES: Readonly<Record<HueId, { pt: { m: string; f: string }; en: string }>> = {
  red: { pt: { m: 'Vermelho', f: 'Vermelha' }, en: 'Red' },
  blue: { pt: { m: 'Azul', f: 'Azul' }, en: 'Blue' },
  yellow: { pt: { m: 'Amarelo', f: 'Amarela' }, en: 'Yellow' },
  green: { pt: { m: 'Verde', f: 'Verde' }, en: 'Green' },
}

/** "Estrela Azul", "Círculo Vermelho", "Estrela Vermelha" / "Blue Star". */
export function stampName(stamp: StampId, locale: Locale): string {
  const symbol = SYMBOL_NAMES[symbolOf(stamp)]
  const hue = HUE_NAMES[hueOf(stamp)]
  return locale === 'pt-BR' ? `${symbol.pt} ${hue.pt[symbol.gender]}` : `${hue.en} ${symbol.en}`
}

/** Chaves dos nomes das linhas. */
export const TEAM_NAME_KEY: Readonly<Record<TeamId, MessageKey>> = {
  plum: 'teamPlum',
  ivory: 'teamIvory',
  graphite: 'teamGraphite',
}

export const TEAM_SHORT_KEY: Readonly<Record<TeamId, MessageKey>> = {
  plum: 'teamPlumShort',
  ivory: 'teamIvoryShort',
  graphite: 'teamGraphiteShort',
}
