import { describe, expect, it } from 'vitest'
import { botData, botDataSchema, parseData } from '../src/index.ts'

describe('data/bots.json', () => {
  it('pesos crescentes: janelas mais cheias valem mais', () => {
    const { attackWeights, defenseWeights, seamBonus } = botData.ideal
    for (let i = 1; i < 5; i++) {
      expect(attackWeights[i]).toBeGreaterThanOrEqual(attackWeights[i - 1] ?? 0)
      expect(defenseWeights[i]).toBeGreaterThanOrEqual(defenseWeights[i - 1] ?? 0)
    }
    // Fechar a própria costura vale mais que bloquear a do adversário.
    expect(seamBonus).toBeGreaterThan(defenseWeights[4] ?? 0)
  })

  it('taxas do bot casual entre 0 e 1', () => {
    for (const value of Object.values(botData.casual)) {
      expect(value).toBeGreaterThanOrEqual(0)
      expect(value).toBeLessThanOrEqual(1)
    }
  })

  it('o schema recusa taxa acima de 1 e pesos fora do tamanho', () => {
    const copy = JSON.parse(JSON.stringify(botData)) as typeof botData
    expect(() =>
      parseData(botDataSchema, { ...copy, casual: { ...copy.casual, mistakeRate: 2 } }, 't'),
    ).toThrow()
    expect(() =>
      parseData(botDataSchema, { ...copy, ideal: { ...copy.ideal, attackWeights: [1, 2] } }, 't'),
    ).toThrow()
  })
})
