/**
 * Conteúdo do jogo: textos PT-BR e EN, valores de regra, tapetes e listas de apelidos, sempre
 * como dados validados por schema (Zod).
 */
export { appName } from './i18n/app-name.ts'
export { botData } from './bots.ts'
export {
  defaultLocale,
  format,
  joinList,
  locales,
  messages,
  pickLocale,
  type Locale,
  type MessageKey,
  type Messages,
} from './i18n/messages.ts'
export { TEAM_NAME_KEY, TEAM_SHORT_KEY, stampName } from './i18n/pieces.ts'
export {
  formatNickname,
  nicknameCount,
  nicknameLists,
  pickNickname,
  type NicknameParts,
} from './nicknames.ts'
export { isNameAllowed, parsePlayerName } from './name-filter.ts'
export { PLAYER_NAME_MAX, cleanPlayerName } from './player-name.ts'
export { rules } from './rules.ts'
export { DEFAULT_RUG_ID, getRug, rugs } from './rugs.ts'
export {
  blockedNamesSchema,
  botDataSchema,
  nicknamesSchema,
  parseData,
  rugLayoutSchema,
  rulesSchema,
  type BotData,
  type NicknameLists,
} from './schemas.ts'
