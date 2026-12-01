import botsJson from '../data/bots.json' with { type: 'json' }
import { botDataSchema, parseData, type BotData } from './schemas.ts'

/**
 * Parâmetros dos bots: pesos da heurística do bot ideal e defeitos do bot casual. Valores
 * INICIAIS, calibrados por simulação (Etapa 2) e por partidas reais (Etapa 7).
 */
export const botData: BotData = parseData(botDataSchema, botsJson, 'data/bots.json')
