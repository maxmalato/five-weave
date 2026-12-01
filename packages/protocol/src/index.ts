/**
 * Tipos das mensagens entre cliente e servidor (Etapa 4).
 *
 * Regra de ouro: o servidor só envia o resultado de `viewFor`. A mesa nunca recebe mão
 * nenhuma, e cada celular só recebe a própria mão. Eventos são sempre públicos.
 */
export const PROTOCOL_VERSION = 0
