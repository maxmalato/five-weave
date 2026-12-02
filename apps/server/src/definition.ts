/**
 * A GameDefinition deste jogo para o kit, montada com os dados já validados do `content`
 * (regras, tapete e pesos dos bots). Aqui o motor e os bots se encontram com a sala; a sala
 * (kit) não sabe nada de botões e retalhos.
 */
import { botMove } from '@five-weave/bots'
import { DEFAULT_RUG_ID, botData, getRug, rules } from '@five-weave/content'
import {
  createRng,
  newGame,
  teamCounts,
  transition,
  validTeams,
  viewFor,
  type Action,
  type GameEvent,
  type GameState,
  type RngState,
  type TeamId,
} from '@five-weave/engine'
import { TABLE_SEAT, type GameDefinition, type SeatEntry } from '@five-weave/kit'
import { parseAction, parseTeam, type GameView } from '@five-weave/protocol'

const rug = getRug(DEFAULT_RUG_ID)
if (rug === undefined) throw new Error('Tapete padrão ausente.')

const TEAMS: readonly TeamId[] = rules.teamOrder

/** Política dos bots de partida (regras, seção 8): "casual" por padrão. */
const BOT_POLICY = 'casual'

const countOf = (taken: readonly TeamId[], team: TeamId) => taken.filter((t) => t === team).length

const toSeats = (seats: readonly SeatEntry<TeamId>[]) =>
  seats.map((s) => ({ id: s.seat, team: s.profile, kind: s.kind, nickname: s.name }))

export const fiveWeave: GameDefinition<GameState, Action, GameEvent, GameView, TeamId, RngState> = {
  id: 'five-weave',
  minSeats: TEAMS.length * rules.teamSize.min,
  maxSeats: TEAMS.length * rules.teamSize.max,

  parseAction,
  parseProfile: parseTeam,

  /** Quem entra vai para a linha com menos assentos (empate: a primeira na ordem da vez). */
  freeProfile: (taken) => {
    let best: TeamId | null = null
    for (const team of TEAMS) {
      const n = countOf(taken, team)
      if (n < rules.teamSize.max && (best === null || n < countOf(taken, best))) best = team
    }
    return best
  },
  hasRoomFor: (taken, team) => countOf(taken, team) < rules.teamSize.max,
  nextProfile: (team) => TEAMS[(TEAMS.indexOf(team) + 1) % TEAMS.length] ?? team,
  validateSeats: (seats) =>
    validTeams(rules, teamCounts(rules, toSeats(seats))) ? null : 'invalidTeams',

  newGame: (seats, seed, previous) => {
    // revanche: começa a linha seguinte à que começou a partida anterior
    const firstTeam =
      previous === null ? undefined : TEAMS[(TEAMS.indexOf(previous.firstTeam) + 1) % TEAMS.length]
    const result = newGame(
      {
        seats: toSeats(seats),
        rugId: rug.id,
        ...(firstTeam === undefined ? {} : { firstTeam }),
      },
      { rules, rug },
      seed,
    )
    // validateSeats já conferiu as linhas; se o motor recusar, é erro de programação
    if (!result.ok) throw new Error(`newGame recusou: ${result.reason}`)
    return result.state
  },
  transition: (state, action, seat) => transition(state, action, { seat }),
  activeSeat: (state) => (state.status === 'playing' ? state.current : null),
  actorsOf: (state) => (state.status === 'playing' ? [state.current] : []),
  turnKey: (state) => String(state.turn),
  isOver: (state) => state.status === 'finished',
  viewFor: (state, viewer) =>
    viewer === TABLE_SEAT ? viewFor(state, 'table') : viewFor(state, viewer),

  newBotState: (seed) => createRng(seed),
  botMove: (view, rng) => {
    // o bot só recebe a visão do próprio assento (nunca a da mesa nem o estado completo)
    if (view.viewer !== 'seat') throw new Error('O bot só joga com a visão de um assento.')
    const decision = botMove(view, BOT_POLICY, { rug, data: botData, rng })
    return { action: decision.action, bot: decision.rng }
  },
}

export { rug }
