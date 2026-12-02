/**
 * Nomes que o servidor sorteia: nome de bot ("Bot Raposa") e o apelido que o anfitrião usa
 * para trocar um nome impróprio. Sempre sem repetir um nome da mesa.
 */
import { PLAYER_NAME_MAX, nicknameLists, pickNickname } from '@five-weave/content'
import type { NameLocale } from '@five-weave/kit'
import { randomInt } from './random.ts'

const taken = (names: readonly string[], name: string) =>
  names.some((n) => n.toLocaleLowerCase() === name.toLocaleLowerCase())

export function botName(names: readonly string[], locale: NameLocale): string {
  let name = ''
  for (let attempt = 0; attempt < 100; attempt++) {
    const animal = nicknameLists.animals[randomInt(nicknameLists.animals.length)]
    name = `Bot ${(locale === 'pt-BR' ? animal?.pt : animal?.en) ?? ''}`
    if (!taken(names, name)) return name
  }
  return `${name} ${String(names.length + 1)}`
}

export function replacementName(names: readonly string[], locale: NameLocale): string {
  let name = ''
  for (let attempt = 0; attempt < 100; attempt++) {
    name = pickNickname(randomInt, locale, PLAYER_NAME_MAX)
    if (!taken(names, name)) return name
  }
  return name
}
