import { getContext, setContext } from 'svelte'

/**
 * Modo online: as telas do celular aparecem DENTRO da tela de jogo online, ao lado (ou embaixo)
 * do tapete. Nesse caso, o cabeçalho próprio de cada tela some (a tela online tem o dela).
 */
const KEY = Symbol('five-weave-embedded')

export const setEmbedded = (): void => {
  setContext(KEY, true)
}

export const isEmbedded = (): boolean => getContext<boolean | undefined>(KEY) === true
