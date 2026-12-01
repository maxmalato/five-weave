import type { HueId, TeamId } from '@five-weave/engine'

/** Tokens visuais (spec, seção 10.1). */
export const COLORS = {
  background: '#1E2A33',
  panel: '#2A3945',
  tile: '#2F4150',
  stitch: '#4E6578',
  border: '#5E7280',
  cream: '#F4EBDD',
  mustard: '#E8B04A',
  text2: '#B8C4CC',
  text3: '#DCE3E8',
  ink: '#4A5A66',
} as const

export const HUE_COLORS: Readonly<Record<HueId, string>> = {
  red: '#D9776F',
  blue: '#7FA6E0',
  yellow: '#E6C86B',
  green: '#9ED6A8',
}

/** Botão de cada linha: preenchimento, furinhos e cor da borda lateral dos cartões. */
export const TEAM_STYLE: Readonly<Record<TeamId, { fill: string; holes: string; accent: string }>> =
  {
    plum: { fill: '#A78BFA', holes: '#1E2A33', accent: '#A78BFA' },
    ivory: { fill: '#EFE6D2', holes: '#1E2A33', accent: '#EFE6D2' },
    graphite: { fill: '#141B21', holes: '#A9B6BF', accent: '#8A97A1' },
  }

/** Caminhos dos 12 símbolos (caixa 100 × 100), na ordem dos índices de SymbolId. */
export const SYMBOL_PATHS: readonly string[] = [
  'M50 16a34 34 0 1 0 .01 0Z',
  'M30 22H70Q78 22 78 30V70Q78 78 70 78H30Q22 78 22 70V30Q22 22 30 22Z',
  'M50 18L84 78H16Z',
  'M50 14L86 50L50 86L14 50Z',
  'M50 16L84 41L71 82H29L16 41Z',
  'M32 20H68L88 50L68 80H32L12 50Z',
  'M36 16H64L84 36V64L64 84H36L16 64V36Z',
  'M40 16H60V40H84V60H60V84H40V60H16V40H40Z',
  'M50 12L60.5 37.5L88 40L67 58.5L73.5 86L50 71.5L26.5 86L33 58.5L12 40L39.5 37.5Z',
  'M50 10Q55 45 90 50Q55 55 50 90Q45 55 10 50Q45 45 50 10Z',
  'M14 64L50 28L86 64L74 76L50 52L26 76Z',
  'M50 84C20 62 12 42 24 28C34 17 46 23 50 34C54 23 66 17 76 28C88 42 80 62 50 84Z',
]
