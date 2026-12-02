import blockedJson from '../data/blocked-names.json' with { type: 'json' }
import { cleanPlayerName } from './player-name.ts'
import { blockedNamesSchema, parseData } from './schemas.ts'

/**
 * Filtro de nomes impróprios (regras, seção 13), em PT-BR e inglês. Melhor esforço: não
 * substitui o anfitrião, que pode trocar um nome impróprio por um apelido sorteado.
 */
const blocked = parseData(blockedNamesSchema, blockedJson, 'data/blocked-names.json')

const LEET: Readonly<Record<string, string>> = {
  '0': 'o',
  '1': 'i',
  '3': 'e',
  '4': 'a',
  '5': 's',
  '7': 't',
  '@': 'a',
}

/** Minúsculas, sem acento e com algarismos trocados por letras parecidas. */
const normalize = (text: string): string =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[0134578@]/g, (c) => LEET[c] ?? c)

/** Sem letras repetidas em sequência ("puuuta" → "puta"). */
const collapse = (text: string): string => text.replace(/(.)\1+/g, '$1')

/**
 * Parte que tem letras repetidas ("porra") só é comparada sem elas se ficar com pelo menos
 * 5 letras (evita bloquear nomes inocentes).
 */
const MIN_COLLAPSED_PART = 5

/** O nome passa no filtro? (Não confere o formato: use `parsePlayerName` para tudo.) */
export function isNameAllowed(name: string): boolean {
  const text = normalize(name)
  const words = text.split(/\s+/)
  if (words.some((w) => blocked.words.includes(w) || blocked.words.includes(collapse(w))))
    return false
  const compact = text.replace(/\s+/g, '')
  const collapsed = collapse(compact)
  return !blocked.parts.some((part) => {
    if (compact.includes(part)) return true
    const short = collapse(part)
    return (short === part || short.length >= MIN_COLLAPSED_PART) && collapsed.includes(short)
  })
}

/**
 * Nome do jogador como o servidor aceita: formato (até 10 caracteres, letras, números e
 * espaço) e filtro de palavras impróprias. Null: recusado.
 */
export function parsePlayerName(text: string): string | null {
  const name = cleanPlayerName(text)
  return name !== null && isNameAllowed(name) ? name : null
}
