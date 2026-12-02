/**
 * Schemas (Zod, versão "mini" para o bundle do cliente) dos dados do jogo. Todo valor que as
 * regras marcam como "(inicial)" vive em dados validados aqui, nunca fixo no código.
 */
import { CELL_COUNT, STAMP_COUNT, TEAMS, totalPatches, validateRugLayout } from '@five-weave/engine'
import * as z from 'zod/mini'

const positiveInt = z.int().check(z.minimum(1))
const nonNegativeInt = z.int().check(z.minimum(0))

export const rulesSchema = z
  .strictObject({
    patchCounts: z.strictObject({
      stampCopies: positiveInt,
      needles: nonNegativeInt,
      scissors: nonNegativeInt,
    }),
    handSizeByPlayers: z.record(z.string().check(z.regex(/^[1-9]\d*$/)), positiveInt),
    handCompensation: z.number().check(z.minimum(0), z.maximum(2)),
    seamsToWin: positiveInt,
    teamSize: z.strictObject({ min: positiveInt, max: positiveInt }),
    teamOrder: z.array(z.enum(TEAMS)).check(z.length(TEAMS.length)),
  })
  .check(
    z.superRefine((rules, ctx) => {
      const seen = new Set<string>()
      const issue = (message: string) => {
        if (seen.has(message)) return
        seen.add(message)
        ctx.issues.push({ code: 'custom', message, input: rules })
      }
      if (new Set(rules.teamOrder).size !== rules.teamOrder.length) {
        issue('teamOrder tem linhas repetidas.')
      }
      const { min, max } = rules.teamSize
      if (min > max) issue('teamSize: min maior que max.')
      const total = totalPatches(rules.patchCounts)
      // Toda composição possível das 3 linhas (min a max assentos cada) precisa de mão e de
      // retalhos suficientes para distribuir.
      for (let a = min; a <= max; a++) {
        for (let b = min; b <= max; b++) {
          for (let c = min; c <= max; c++) {
            const players = a + b + c
            const handSize = rules.handSizeByPlayers[String(players)]
            if (handSize === undefined) {
              issue(`Falta o tamanho da mão para ${String(players)} assentos.`)
              continue
            }
            const largestTotal = Math.max(a, b, c) * handSize
            const dealt = [a, b, c].reduce((sum, size) => {
              const bonus = Math.round(
                (rules.handCompensation * (largestTotal - size * handSize)) / size,
              )
              return sum + size * (handSize + bonus)
            }, 0)
            if (dealt > total) {
              issue(`Retalhos insuficientes para as linhas ${String(a)}-${String(b)}-${String(c)}.`)
            }
          }
        }
      }
    }),
  )

export const rugLayoutSchema = z
  .strictObject({
    id: z.string().check(z.regex(/^rug-[a-z0-9-]+$/)),
    seed: z.int(),
    cells: z
      .array(z.nullable(z.int().check(z.minimum(0), z.maximum(STAMP_COUNT - 1))))
      .check(z.length(CELL_COUNT)),
  })
  .check(
    z.superRefine((rug, ctx) => {
      for (const problem of validateRugLayout(rug)) {
        ctx.issues.push({
          code: 'custom',
          message: `${problem.code}: ${problem.detail}`,
          input: rug,
        })
      }
    }),
  )

const rate = z.number().check(z.minimum(0), z.maximum(1))
const weights = z.array(z.number().check(z.minimum(0))).check(z.length(5))

/**
 * Parâmetros dos bots (spec, seção 9). `ideal`: pesos da heurística de uma jogada, por
 * quantidade de casas da linha numa janela de 5 (índice 0 a 4). `casual`: o ideal com defeitos.
 */
export const botDataSchema = z.strictObject({
  ideal: z.strictObject({
    /** Ganho por janela da própria linha com n casas (0 a 4). */
    attackWeights: weights,
    /** Valor de completar uma costura. */
    seamBonus: z.number().check(z.minimum(0)),
    /** Valor de ocupar/cortar uma casa de janela adversária com n casas (0 a 4). */
    defenseWeights: weights,
    /** Fração do ataque ganha ao abrir uma janela própria com a Tesoura. */
    unlockFactor: z.number().check(z.minimum(0)),
    /** Custo de gastar Agulha ou Tesoura. */
    specialPenalty: z.number().check(z.minimum(0)),
  }),
  casual: z.strictObject({
    mistakeRate: rate,
    ignoreThreatRate: rate,
    wasteSpecialRate: rate,
  }),
})

export type BotData = z.infer<typeof botDataSchema>

/**
 * Palavra de apelido: só letras latinas (com acento), hífen e espaço. Nada de texto livre.
 * Faixa explícita em vez de `\p{L}`, que navegadores de Smart TV antigos não entendem.
 */
const LETTER = 'A-Za-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u00FF'
const word = z.string().check(z.regex(new RegExp(`^[${LETTER}][${LETTER} -]*[${LETTER}]$`)))

export const nicknamesSchema = z
  .strictObject({
    adjectives: z
      .array(z.strictObject({ pt: z.strictObject({ m: word, f: word }), en: word }))
      .check(z.minLength(10)),
    animals: z
      .array(z.strictObject({ pt: word, gender: z.enum(['m', 'f']), en: word }))
      .check(z.minLength(10)),
  })
  .check(
    z.superRefine((lists, ctx) => {
      const unique = (label: string, values: string[]) => {
        const lower = values.map((v) => v.toLowerCase())
        if (new Set(lower).size !== lower.length) {
          ctx.issues.push({ code: 'custom', message: `${label} repetido.`, input: lists })
        }
      }
      unique(
        'Adjetivo (PT, masculino)',
        lists.adjectives.map((a) => a.pt.m),
      )
      unique(
        'Adjetivo (PT, feminino)',
        lists.adjectives.map((a) => a.pt.f),
      )
      unique(
        'Adjetivo (EN)',
        lists.adjectives.map((a) => a.en),
      )
      unique(
        'Animal (PT)',
        lists.animals.map((a) => a.pt),
      )
      unique(
        'Animal (EN)',
        lists.animals.map((a) => a.en),
      )
    }),
  )

export type NicknameLists = z.infer<typeof nicknamesSchema>

const blockedEntry = z.string().check(z.regex(/^[a-z]{2,16}$/))

/** Lista do filtro de nomes: minúsculas, sem acento e sem algarismos. */
export const blockedNamesSchema = z.object({
  words: z.array(blockedEntry).check(z.minLength(1)),
  parts: z.array(blockedEntry).check(z.minLength(1)),
})

/** Valida e devolve os dados; lança um erro legível se estiverem inválidos. */
export function parseData<T>(schema: z.ZodMiniType<T>, input: unknown, label: string): T {
  const result = schema.safeParse(input)
  if (!result.success) {
    const details = result.error.issues
      .map((i) => `${i.path.join('.') || '(raiz)'}: ${i.message}`)
      .join('; ')
    throw new Error(`Dados inválidos em ${label}: ${details}`)
  }
  return result.data
}
