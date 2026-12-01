import nicknamesJson from '../data/nicknames.json' with { type: 'json' }
import type { Locale } from './i18n/messages.ts'
import { cleanPlayerName } from './player-name.ts'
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

/**
 * Sorteia um apelido que já é um nome de jogador válido (até `maxLength` caracteres, só letras,
 * números e espaço: "Beija-flor" fica de fora). `draw(n)` devolve um inteiro de 0 a n − 1 (o
 * PRNG de quem chama). Sem combinação válida em 50 tentativas, usa só um animal válido.
 */
export function pickNickname(
  draw: (max: number) => number,
  locale: Locale,
  maxLength: number,
): string {
  for (let attempt = 0; attempt < 50; attempt++) {
    const name = formatNickname(
      {
        adjective: draw(nicknameLists.adjectives.length),
        animal: draw(nicknameLists.animals.length),
      },
      locale,
    )
    if (name.length <= maxLength && cleanPlayerName(name) === name) return name
  }
  const animals = nicknameLists.animals
    .map((a) => (locale === 'pt-BR' ? a.pt : a.en))
    .filter((a) => a.length <= maxLength && cleanPlayerName(a) === a)
  return animals[draw(animals.length)] ?? 'Ana'
}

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
