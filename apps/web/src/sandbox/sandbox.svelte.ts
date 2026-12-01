import { botMove } from '@five-weave/bots'
import {
  DEFAULT_RUG_ID,
  botData,
  format,
  pickNickname,
  getRug,
  messages,
  nicknameLists,
  rules,
  type Locale,
  type MessageKey,
} from '@five-weave/content'
import {
  createRng,
  newGame,
  nextInt,
  patchKind,
  teamCounts,
  transition,
  validTeams,
  viewFor,
  type Action,
  type GameEvent,
  type GameState,
  type RngState,
  type RugLayout,
  type Seat,
  type SeatId,
  type TeamId,
} from '@five-weave/engine'
import { ROOM_CODE_ALPHABET, ROOM_CODE_LENGTH } from '@five-weave/kit'
import type { LastAction, LobbySeat, Toast } from '../lib/types.ts'
import { applyPreset, type Preset } from './presets.ts'

export interface SandboxOptions {
  readonly sizes: readonly [number, number, number]
  readonly humans: number
  readonly seed: number
  readonly preset: Preset | null
  /** Joga sozinho a jogada da vitória (para ver o fim da partida isolado). */
  readonly autoplay?: boolean
  readonly botDelay: number
}

const TEAMS: readonly TeamId[] = ['plum', 'ivory', 'graphite']

/**
 * Sandbox de desenvolvimento: faz o papel do servidor, em memória. Guarda o estado completo e
 * entrega a cada tela SÓ a visão dela (mesa: TableView; celular: SeatView do próprio assento).
 * Os bots jogam com `botMove` sobre a visão do próprio assento.
 */
export class Sandbox {
  phase = $state<'lobby' | 'game'>('lobby')
  seats = $state<LobbySeat[]>([])
  game = $state.raw<GameState | null>(null)
  last = $state.raw<LastAction | null>(null)
  toasts = $state<Toast[]>([])
  away = $state<SeatId[]>([])
  suggestions = $state<Record<SeatId, string>>({})
  firstTeam = $state<TeamId>('plum')
  readonly roomCode: string
  readonly rug: RugLayout
  private rng: RngState
  private timer: ReturnType<typeof setTimeout> | null = null
  private toastId = 0
  private games = 0

  private readonly options: SandboxOptions
  private readonly locale: () => Locale

  constructor(options: SandboxOptions, locale: () => Locale) {
    this.options = options
    this.locale = locale
    const rug = getRug(DEFAULT_RUG_ID)
    if (rug === undefined) throw new Error('Tapete ausente.')
    this.rug = rug
    this.rng = createRng(options.seed)
    this.roomCode = Array.from({ length: ROOM_CODE_LENGTH }, () =>
      ROOM_CODE_ALPHABET.charAt(this.draw(ROOM_CODE_ALPHABET.length)),
    ).join('')
    const seats: LobbySeat[] = []
    let n = 0
    for (let round = 0; round < 4; round++) {
      TEAMS.forEach((team, t) => {
        if (round >= (options.sizes[t] ?? 0)) return
        n += 1
        const human = n <= options.humans
        seats.push({
          id: `s${String(n)}`,
          team,
          kind: human ? 'human' : 'bot',
          name: human ? '' : this.botName(seats),
          joined: !human,
          host: n === 1,
        })
      })
    }
    this.seats = seats
    for (const seat of seats) if (seat.kind === 'human') this.reroll(seat.id)
    if (options.preset !== null) {
      this.seats = seats.map((s) =>
        s.joined ? s : { ...s, joined: true, name: this.suggestions[s.id] ?? s.id },
      )
      this.start(options.preset)
      if (options.autoplay === true) this.playWinningMove()
    }
  }

  private draw(max: number): number {
    const drawn = nextInt(this.rng, max)
    this.rng = drawn.rng
    return drawn.value
  }

  private t(key: MessageKey, params?: Readonly<Record<string, string | number>>): string {
    return format(messages[this.locale()][key], params)
  }

  /** Nome de bot sem repetir nenhum nome da mesa. */
  private botName(seats: readonly LobbySeat[] = this.seats): string {
    const taken = seats.map((s) => s.name)
    let name = ''
    for (let attempt = 0; attempt < 100; attempt++) {
      const animal = nicknameLists.animals[this.draw(nicknameLists.animals.length)]
      name = `Bot ${(this.locale() === 'pt-BR' ? animal?.pt : animal?.en) ?? ''}`
      if (!taken.includes(name)) return name
    }
    return `${name} ${String(this.seats.length + 1)}`
  }

  /** Sugestão de nome (apelido sorteado) para quem está entrando. */
  reroll(seat: SeatId): void {
    const name = pickNickname((max) => this.draw(max), this.locale(), 10)
    this.suggestions = { ...this.suggestions, [seat]: name }
  }

  join(seat: SeatId, name: string): void {
    this.seats = this.seats.map((s) => (s.id === seat ? { ...s, name, joined: true } : s))
  }

  move(seat: SeatId, team: TeamId): void {
    if (this.seats.filter((s) => s.team === team).length >= rules.teamSize.max) return
    this.seats = this.seats.map((s) => (s.id === seat ? { ...s, team } : s))
  }

  addBot(team: TeamId): void {
    if (this.seats.filter((s) => s.team === team).length >= rules.teamSize.max) return
    const id = `s${String(this.seats.length + 1 + this.games * 100)}`
    this.seats = [
      ...this.seats,
      { id, team, kind: 'bot', name: this.botName(), joined: true, host: false },
    ]
  }

  removeBot(seat: SeatId): void {
    this.seats = this.seats.filter((s) => s.id !== seat || s.kind !== 'bot')
  }

  /** Pessoas que ainda não entraram pelo celular. */
  get pending(): number {
    return this.seats.filter((s) => !s.joined).length
  }

  /** Linhas válidas (1 a 4 assentos cada), contando só quem já entrou. */
  get teamsOk(): boolean {
    const joined = this.seats.filter((s) => s.joined)
    return validTeams(
      rules,
      teamCounts(
        rules,
        joined.map((s) => ({ id: s.id, team: s.team, kind: s.kind, nickname: s.name })),
      ),
    )
  }

  get ready(): boolean {
    return this.pending === 0 && this.teamsOk
  }

  start(preset: Preset | null = null): void {
    const seats: Seat[] = this.seats.map((s) => ({
      id: s.id,
      team: s.team,
      kind: s.kind,
      nickname: s.name,
    }))
    const result = newGame(
      { seats, rugId: this.rug.id, firstTeam: this.firstTeam },
      { rules, rug: this.rug },
      this.options.seed + this.games,
    )
    if (!result.ok) throw new Error(`newGame recusou: ${result.reason}`)
    this.games += 1
    this.game = preset === null ? result.state : applyPreset(result.state, preset)
    this.last = null
    this.phase = 'game'
    this.schedule()
  }

  /** Revanche: começa a linha seguinte; com `swapTeams`, as pessoas trocam de linha. */
  rematch(swapTeams = false): void {
    this.firstTeam = TEAMS[(TEAMS.indexOf(this.firstTeam) + 1) % TEAMS.length] ?? 'plum'
    if (swapTeams) {
      this.seats = this.seats.map((s) => ({
        ...s,
        team: TEAMS[(TEAMS.indexOf(s.team) + 1) % 3] ?? s.team,
      }))
    }
    this.start()
  }

  close(): void {
    this.clearTimer()
    this.game = null
    this.phase = 'lobby'
  }

  tableView() {
    return this.game === null ? null : viewFor(this.game, 'table')
  }

  seatView(seat: SeatId) {
    return this.game === null ? null : viewFor(this.game, seat)
  }

  /** Ação enviada por um assento (celular ou bot). O "servidor" confere e aplica. */
  act(seat: SeatId, action: Action): void {
    if (this.game === null) return
    const result = transition(this.game, action, { seat })
    if (!result.ok) {
      this.toast(`Ação recusada: ${result.reason}`)
      return
    }
    this.game = result.state
    for (const event of result.events) this.onEvent(event)
    this.schedule()
  }

  private onEvent(event: GameEvent): void {
    switch (event.type) {
      case 'button-placed':
        this.last = { kind: 'placed', seat: event.seat, team: event.team, cell: event.cell }
        break
      case 'button-cut':
        this.last = { kind: 'cut', seat: event.seat, victim: event.victim, cell: event.cell }
        break
      case 'patch-swapped':
        this.last = { kind: 'swapped', seat: event.seat, patchId: event.patchId }
        break
      case 'turn-skipped':
        this.last = { kind: 'skipped', seat: event.seat }
        this.toast(this.t('toastSkipped', { name: this.nameOf(event.seat) }))
        break
      case 'bag-reshuffled':
        this.toast(this.t('toastBagReshuffled'))
        break
      default:
        break
    }
  }

  private nameOf(seat: SeatId): string {
    return this.seats.find((s) => s.id === seat)?.name ?? seat
  }

  /** Procura, entre as jogadas da vez, uma que termina a partida, e a joga. */
  private playWinningMove(): void {
    const game = this.game
    if (game === null) return
    const seat = game.current
    for (const patch of viewFor(game, seat).legal.patches) {
      for (const cell of patch.cells) {
        const kind = patchKind(patch.patchId, game.patchCounts)?.kind
        const action: Action =
          kind === 'needle'
            ? { type: 'play-needle', patchId: patch.patchId, cell }
            : kind === 'scissors'
              ? { type: 'cut', patchId: patch.patchId, cell }
              : { type: 'play-stamp', patchId: patch.patchId, cell }
        const result = transition(game, action, { seat })
        if (result.ok && result.state.status === 'finished') {
          this.act(seat, action)
          return
        }
      }
    }
  }

  /** Simula a desconexão de uma pessoa: o bot assume a vez dela. */
  disconnect(seat: SeatId): void {
    if (this.away.includes(seat)) return
    this.away = [...this.away, seat]
    this.toast(this.t('toastBotTookOver', { name: this.nameOf(seat) }))
    this.schedule()
  }

  reconnect(seat: SeatId): void {
    this.away = this.away.filter((s) => s !== seat)
    this.toast(this.t('toastPlayerReturned', { name: this.nameOf(seat) }))
  }

  toast(text: string): void {
    const id = ++this.toastId
    this.toasts = [...this.toasts, { id, text }].slice(-3)
    setTimeout(() => {
      this.toasts = this.toasts.filter((t) => t.id !== id)
    }, 4500)
  }

  private isBotTurn(): boolean {
    const game = this.game
    if (game?.status !== 'playing') return false
    const seat = this.seats.find((s) => s.id === game.current)
    return seat?.kind === 'bot' || this.away.includes(game.current)
  }

  private clearTimer(): void {
    if (this.timer !== null) clearTimeout(this.timer)
    this.timer = null
  }

  private schedule(): void {
    this.clearTimer()
    if (!this.isBotTurn()) return
    this.timer = setTimeout(() => {
      const game = this.game
      if (game === null || !this.isBotTurn()) return
      const seat = game.current
      const decision = botMove(viewFor(game, seat), 'casual', {
        rug: this.rug,
        data: botData,
        rng: this.rng,
      })
      this.rng = decision.rng
      this.act(seat, decision.action)
    }, this.options.botDelay)
  }

  dispose(): void {
    this.clearTimer()
  }
}
