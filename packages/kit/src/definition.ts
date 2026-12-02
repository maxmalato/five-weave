/**
 * O kit conhece o jogo só por esta interface (spec, seção 3). Nada aqui sabe de botões,
 * retalhos ou tapete.
 *
 * Diferença em relação ao kit do `village-flood`: aqui há informação escondida POR ASSENTO.
 * `viewFor(state, seat)` devolve só o que aquele assento pode ver, e `viewFor(state, TABLE_SEAT)`
 * o que a mesa pode ver. O kit nunca entrega o estado completo a ninguém, nem ao bot: o bot
 * recebe a visão do próprio assento.
 */

/** Identificador opaco de um assento (ex.: "s1"). */
export type SeatId = string

/** Assento da mesa (modo mesa): a tela grande que mostra a partida. Nas mensagens, `seat: 'table'`. */
export const TABLE_SEAT = 'table'
export type Viewer = SeatId

export type TransitionOutcome<S, E> =
  | { readonly ok: true; readonly state: S; readonly events: readonly E[] }
  | { readonly ok: false; readonly reason: string }

/** Assento como o jogo o recebe ao começar a partida (na ordem em que entraram). */
export interface SeatEntry<P> {
  readonly seat: SeatId
  readonly name: string
  readonly kind: 'human' | 'bot'
  readonly profile: P
}

/**
 * Definição de um jogo para o kit. S = estado completo (fica só no servidor), A = ação,
 * E = evento (sempre público), V = visão (de um assento ou da mesa), P = perfil do assento
 * (aqui, a linha), B = estado do bot (ex.: o PRNG dele; também fica só no servidor).
 */
export interface GameDefinition<S, A, E, V, P, B> {
  readonly id: string
  readonly minSeats: number
  readonly maxSeats: number

  /** Validam o que chega do aparelho. Null: recusado. */
  parseAction(raw: unknown): A | null
  parseProfile(raw: unknown): P | null

  /** Perfil para um assento novo, dados os já usados (null: não há vaga). */
  freeProfile(taken: readonly P[]): P | null
  /** Cabe mais um assento com este perfil? (ex.: linha com menos de 4). */
  hasRoomFor(taken: readonly P[], profile: P): boolean
  /** Perfil seguinte (revanche com troca de linhas). */
  nextProfile(profile: P): P
  /** Problema na combinação de assentos; null se a partida pode começar. */
  validateSeats(seats: readonly SeatEntry<P>[]): string | null

  /** Partida nova; `previous` é a partida anterior na mesma sala (revanche), se houver. */
  newGame(seats: readonly SeatEntry<P>[], seed: number, previous: S | null): S
  transition(state: S, action: A, seat: SeatId): TransitionOutcome<S, E>
  /** Assento dono da vez; null quando a partida acabou. */
  activeSeat(state: S): SeatId | null
  /** Quem pode agir agora (o servidor recusa qualquer outro). */
  actorsOf(state: S): readonly SeatId[]
  /** Muda a cada vez (devolve o assento a quem voltou e passa ao bot o de quem caiu). */
  turnKey(state: S): string
  isOver(state: S): boolean
  /** Visão de um assento (só a própria mão) ou da mesa (nenhuma mão). NÃO é identidade. */
  viewFor(state: S, viewer: Viewer): V

  newBotState(seed: number): B
  /** Jogada do bot: função pura que só recebe a VISÃO do próprio assento. */
  botMove(view: V, bot: B): { readonly action: A; readonly bot: B }
}
