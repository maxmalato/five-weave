import nicknamesJson from '../data/nicknames.json' with { type: 'json' }
import type { Locale } from './i18n/messages.ts'
import { nicknamesSchema, parseData, type NicknameLists } from './schemas.ts'

/**
 * Apelidos montados por listas (adjetivo + animal). Sem texto livre. Em PT-BR o adjetivo
 * concorda com o gênero do animal ("Raposa Atenta", "Pardal Atento"); em inglês o adjetivo
 * vem antes ("Watchful Fox"). O sorteio fica no servidor (Etapa 4), com o PRNG.
 */
export const nicknameLists: NicknameLists = parseData(
  nicknamesSchema,
  nicknamesJson,
  'data/nicknames.json',
)

/** Um apelido é um par de índices: o texto depende do idioma. */
export interface NicknameParts {
  readonly adjective: number
  readonly animal: number
}

/** Quantidade de apelidos diferentes. */
export const nicknameCount = nicknameLists.adjectives.length * nicknameLists.animals.length

/** Apelido escrito no idioma. Lança erro para índices fora das listas. */
export function formatNickname(parts: NicknameParts, locale: Locale): string {
  const adjective = nicknameLists.adjectives[parts.adjective]
  const animal = nicknameLists.animals[parts.animal]
  if (adjective === undefined || animal === undefined) {
    throw new RangeError('Apelido fora das listas.')
  }
  return locale === 'pt-BR'
    ? `${animal.pt} ${adjective.pt[animal.gender]}`
    : `${adjective.en} ${animal.en}`
}
