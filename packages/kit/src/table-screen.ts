/**
 * A tela da mesa só é oferecida em tela grande: o menor lado da tela FÍSICA (não da janela nem
 * da orientação) deve ter pelo menos 600 px CSS (regras, seção 8). Tablet conta; celular nunca,
 * nem deitado. É uma barreira de interface, não de segurança.
 */
export const TABLE_MIN_SCREEN_SIDE = 600

/** Medidas da tela física, como em `window.screen` (sem depender da API do navegador). */
export interface ScreenSize {
  readonly width: number
  readonly height: number
}

export const canShowTable = (screen: ScreenSize): boolean =>
  Math.min(screen.width, screen.height) >= TABLE_MIN_SCREEN_SIDE
