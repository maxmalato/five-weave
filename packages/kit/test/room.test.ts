import { describe, expect, it } from 'vitest'
import {
  DEFAULT_TIMINGS,
  MESSAGE_LIMIT,
  RateLimiter,
  ROOM_CODE_ALPHABET,
  ROOM_TTL_MS,
  TABLE_SEAT,
  act,
  addBot,
  backToLobby,
  closeRoom,
  endGame,
  createRoom,
  disconnect,
  gameViewFor,
  isExpired,
  joinRoom,
  leave,
  newRoomCode,
  nextWake,
  normalizeRoomCode,
  parseClientMessage,
  reconnect,
  rematch,
  removeSeat,
  renameSeat,
  roomView,
  setName,
  setTeam,
  startGame,
  tick,
  type RoomRecord,
} from '../src/index.ts'
import { toyGame as def, type Team, type ToyState } from './toy-game.ts'

type Rec = RoomRecord<ToyState, Team, number>
const T = { takeoverMs: 1000, botStepMs: 100 }
const seeds = { game: 7, bot: 3 }

function must<O extends { readonly error?: string }>(out: O): O {
  if (out.error !== undefined) throw new Error(`recusado: ${out.error}`)
  return out
}

/** Sala com Ana (anfitriã), Bruno e Carla, uma por linha. */
function lobby(withTable = false): Rec {
  let r = createRoom<ToyState, Team, number>('ABC234', 0, withTable ? 'hash-mesa' : null)
  for (const [i, name] of ['Ana', 'Bruno', 'Carla'].entries()) {
    r = must(joinRoom(def, r, name, `hash-${String(i + 1)}`, 1)).record
  }
  return r
}

function started(withTable = false): Rec {
  return must(startGame(def, lobby(withTable), 's1', seeds, 2, T)).record
}

describe('código da sala', () => {
  it('gera 6 caracteres do alfabeto e descarta bytes que dariam viés', () => {
    const bytes = [255, 250, 0, 30, 31, 61, 62, 247, 248]
    let i = 0
    const code = newRoomCode(() => bytes[i++] ?? 0)
    expect(code).toHaveLength(6)
    // 255 e 250 (≥ 248) são descartados; 0 → A, 30 → 9, 31 → A, 61 → 9, 62 → A, 247 → 9
    expect(code).toBe('A9A9A9')
    for (const c of code) expect(ROOM_CODE_ALPHABET).toContain(c)
  })

  it('normaliza o código digitado e recusa o que não é código', () => {
    expect(normalizeRoomCode(' abc-234 ')).toBe('ABC234')
    expect(normalizeRoomCode('ABC23')).toBeNull()
    expect(normalizeRoomCode('ABC2O4')).toBeNull()
  })
})

describe('lobby', () => {
  it('o primeiro a entrar é o anfitrião; cada pessoa vai para a linha com menos assentos', () => {
    const r = lobby()
    expect(r.host).toBe('s1')
    expect(r.seats.map((s) => [s.seat, s.profile])).toEqual([
      ['s1', 'a'],
      ['s2', 'b'],
      ['s3', 'c'],
    ])
  })

  it('não guarda o token, só o hash, e a visão da sala não traz nem o hash', () => {
    const r = lobby()
    expect(r.seats[0]?.tokenHash).toBe('hash-1')
    expect(JSON.stringify(roomView(def, r, 5))).not.toContain('hash')
  })

  it('recusa nome repetido (sem diferença de maiúsculas), vazio ou nulo', () => {
    const r = lobby()
    expect(joinRoom(def, r, 'ana', 'x', 2).error).toBe('nameTaken')
    expect(joinRoom(def, r, '', 'x', 2).error).toBe('invalidName')
    expect(joinRoom(def, r, null, 'x', 2).error).toBe('invalidName')
    expect(setName(r, 's2', 'Carla', 2).error).toBe('nameTaken')
    expect(must(setName(r, 's2', 'Diego', 2)).record.seats[1]?.name).toBe('Diego')
  })

  it('só o anfitrião muda linhas, põe e tira bots e troca nomes; linha cheia é recusada', () => {
    let r = lobby()
    expect(setTeam(def, r, 's2', 's3', 'a', 2).error).toBe('onlyHost')
    r = must(setTeam(def, r, 's1', 's3', 'a', 2)).record
    expect(setTeam(def, r, 's1', 's2', 'a', 2).error).toBe('teamFull')
    expect(setTeam(def, r, 's1', 's2', 'z', 2).error).toBe('invalidProfile')
    expect(addBot(def, r, 's2', 'c', 'Bot Urso', 2).error).toBe('onlyHost')
    r = must(addBot(def, r, 's1', 'c', 'Bot Urso', 2)).record
    expect(addBot(def, r, 's1', 'b', 'Bot Urso', 2).error).toBe('nameTaken')
    expect(r.seats.at(-1)).toMatchObject({ kind: 'bot', profile: 'c', presence: 'bot' })
    expect(renameSeat(r, 's2', 's1', 'Raposa', 2).error).toBe('onlyHost')
    r = must(renameSeat(r, 's1', 's2', 'Raposa', 2)).record
    expect(r.seats[1]?.name).toBe('Raposa')
    expect(removeSeat(r, 's1', 's2', 2).error).toBe('stillConnected')
    r = must(removeSeat(r, 's1', 's4', 2)).record
    expect(r.seats).toHaveLength(3)
  })

  it('o motivo para não começar vem da sala (a tela não calcula regra)', () => {
    let r = createRoom<ToyState, Team, number>('ABC234', 0, null)
    expect(roomView(def, r, 0).startProblem).toBe('notEnoughSeats')
    r = lobby()
    expect(roomView(def, r, 0).startProblem).toBeNull()
    r = must(setTeam(def, r, 's1', 's3', 'a', 2)).record
    expect(roomView(def, r, 0).startProblem).toBe('emptyTeam')
    expect(startGame(def, r, 's1', seeds, 2, T).error).toBe('cannotStart:emptyTeam')
  })

  it('sair no lobby libera o assento e o anfitrião passa ao seguinte', () => {
    const r = must(leave(def, lobby(), 's1', 2, T)).record
    expect(r.seats.map((s) => s.seat)).toEqual(['s2', 's3'])
    expect(r.host).toBe('s2')
  })

  it('anfitrião que cai no lobby passa a vez de anfitrião e quem caiu bloqueia o começo', () => {
    let r = must(disconnect(def, lobby(), 's1', 2, T)).record
    expect(r.host).toBe('s2')
    expect(roomView(def, r, 2).startProblem).toBe('someoneAway')
    r = must(removeSeat(r, 's2', 's1', 3)).record
    expect(r.seats.map((s) => s.seat)).toEqual(['s2', 's3'])
  })

  it('não aceita pessoa nova depois do começo; volta só quem tem token', () => {
    const r = started()
    expect(joinRoom(def, r, 'Diego', 'x', 3).error).toBe('gameStarted')
    expect(reconnect(r, 'desconhecido', 3).error).toBe('unknownToken')
  })
})

describe('partida', () => {
  it('cada um vê só o próprio segredo; a mesa não vê nenhum', () => {
    const r = started(true)
    const table = JSON.stringify(gameViewFor(def, r, TABLE_SEAT))
    expect(table).not.toContain('SECRET')
    const s1 = JSON.stringify(gameViewFor(def, r, 's1'))
    expect(s1).toContain('SECRET-s1')
    expect(s1).not.toContain('SECRET-s2')
    expect(gameViewFor(def, r, 's9')).toBeNull()
  })

  it('recusa ação de quem não tem a vez, da mesa e ação inválida', () => {
    const r = started(true)
    expect(act(def, r, 's2', { type: 'add', n: 1 }, 3, T).error).toBe('notYourTurn')
    expect(act(def, r, TABLE_SEAT, { type: 'add', n: 1 }, 3, T).error).toBe('notYourControl')
    expect(act(def, r, 's1', { type: 'nada' }, 3, T).error).toBe('badAction')
    expect(act(def, r, 's1', { type: 'add', n: 9 }, 3, T).error).toBe('refused:invalid-action')
    const out = must(act(def, r, 's1', { type: 'add', n: 2 }, 3, T))
    expect(out.events).toEqual([{ type: 'added', seat: 's1', n: 2 }])
    expect(out.by).toBe('s1')
  })

  it('o bot joga sozinho no alarme, uma ação por vez, com a visão do próprio assento', () => {
    let r = lobby()
    r = must(addBot(def, r, 's1', 'a', 'Bot Urso', 1)).record
    r = must(startGame(def, r, 's1', seeds, 2, T)).record
    // ordem: s1, s2, s3, s4 (bot)
    r = must(act(def, r, 's1', { type: 'add', n: 1 }, 3, T)).record
    r = must(act(def, r, 's2', { type: 'add', n: 1 }, 4, T)).record
    r = must(act(def, r, 's3', { type: 'add', n: 1 }, 5, T)).record
    expect(r.nextBotAt).toBe(5 + T.botStepMs)
    expect(must(tick(def, r, 6, T)).events).toEqual([])
    const out = must(tick(def, r, 5 + T.botStepMs, T))
    expect(out.events).toEqual([{ type: 'added', seat: 's4', n: 2 }])
    expect(out.record.bot).toBe(seeds.bot + 1)
  })

  it('caiu na própria vez: o bot assume depois do prazo e joga', () => {
    let r = started()
    const away = must(disconnect(def, r, 's1', 10, T))
    expect(away.notices).toEqual([{ type: 'player-away', seat: 's1' }])
    r = away.record
    expect(r.seats[0]).toMatchObject({ presence: 'away', takeoverAt: 10 + T.takeoverMs })
    expect(nextWake(r)).toBe(10 + T.takeoverMs)
    expect(roomView(def, r, 510).seats[0]?.takeoverInMs).toBe(500)
    const taken = must(tick(def, r, 10 + T.takeoverMs, T))
    expect(taken.notices).toEqual([{ type: 'bot-took-over', seat: 's1' }])
    r = taken.record
    expect(r.seats[0]?.presence).toBe('bot')
    const played = must(tick(def, r, 10 + T.takeoverMs + T.botStepMs, T))
    expect(played.events[0]).toMatchObject({ seat: 's1' })
  })

  it('caiu fora da vez: o bot assume no início da vez dela', () => {
    let r = must(disconnect(def, started(), 's2', 10, T)).record
    expect(r.seats[1]?.takeoverAt).toBeNull()
    const out = must(act(def, r, 's1', { type: 'add', n: 1 }, 11, T))
    expect(out.notices).toEqual([{ type: 'bot-took-over', seat: 's2' }])
    r = out.record
    expect(r.seats[1]?.presence).toBe('bot')
    expect(r.nextBotAt).toBe(11 + T.botStepMs)
  })

  it('volta pelo token: retoma no início da própria vez, nunca no meio da vez do bot', () => {
    let r = must(disconnect(def, started(), 's2', 10, T)).record
    r = must(act(def, r, 's1', { type: 'add', n: 1 }, 11, T)).record // bot assume s2
    const back = must(reconnect(r, 'hash-2', 12))
    expect(back.seat).toBe('s2')
    r = back.record
    expect(r.seats[1]?.presence).toBe('returning')
    expect(act(def, r, 's2', { type: 'add', n: 1 }, 12, T).error).toBe('notYourControl')
    r = must(tick(def, r, 11 + T.botStepMs, T)).record // bot joga a vez de s2
    r = must(act(def, r, 's3', { type: 'add', n: 1 }, 13, T)).record
    const turn = must(act(def, r, 's1', { type: 'add', n: 1 }, 14, T))
    expect(turn.notices).toEqual([{ type: 'player-returned', seat: 's2' }])
    expect(turn.record.seats[1]?.presence).toBe('connected')
    expect(turn.record.nextBotAt).toBeNull()
  })

  it('quem cai antes de o bot assumir volta na hora', () => {
    let r = must(disconnect(def, started(), 's1', 10, T)).record
    const back = must(reconnect(r, 'hash-1', 11))
    expect(back.notices).toEqual([{ type: 'player-returned', seat: 's1' }])
    r = back.record
    expect(r.seats[0]).toMatchObject({ presence: 'connected', takeoverAt: null })
  })

  it('mesa que cai não pausa a partida: só gera avisos', () => {
    let r = must(reconnect(started(true), 'hash-mesa', 3)).record
    expect(r.table?.connected).toBe(true)
    const away = must(disconnect(def, r, TABLE_SEAT, 4, T))
    expect(away.notices).toEqual([{ type: 'table-away' }])
    r = away.record
    expect(r.table?.connected).toBe(false)
    r = must(act(def, r, 's1', { type: 'add', n: 1 }, 5, T)).record
    const back = must(reconnect(r, 'hash-mesa', 6))
    expect(back.seat).toBe(TABLE_SEAT)
    expect(back.notices).toEqual([{ type: 'table-back' }])
  })

  it('fim: revanche (com troca de linhas) e volta ao lobby, pelo anfitrião ou pela mesa', () => {
    let r = started(true)
    let n = 0
    while (r.status === 'playing' && r.game !== null) {
      const seat = def.activeSeat(r.game) ?? ''
      r = must(act(def, r, seat, { type: 'add', n: 3 }, 10 + n++, T)).record
    }
    expect(r.status).toBe('over')
    expect(rematch(def, r, 's2', false, seeds, 30, T).error).toBe('onlyHost')
    const again = must(rematch(def, r, TABLE_SEAT, true, { game: 8, bot: 1 }, 30, T)).record
    expect(again.status).toBe('playing')
    expect(again.game?.games).toBe(2)
    expect(again.seats.map((s) => s.profile)).toEqual(['b', 'c', 'a'])
    expect(backToLobby(again, 's1', 31).error).toBe('notOver')
    const back = must(backToLobby(r, 's1', 31)).record
    expect(back).toMatchObject({ status: 'lobby', game: null, bot: null })
  })

  it('a sala expira 12 h depois da última atividade', () => {
    const r = lobby()
    expect(isExpired(r, 1 + ROOM_TTL_MS - 1)).toBe(false)
    expect(isExpired(r, 1 + ROOM_TTL_MS)).toBe(true)
    expect(nextWake(r)).toBe(1 + ROOM_TTL_MS)
  })
})

describe('mensagens e limites', () => {
  it('valida as mensagens recebidas e descarta o resto', () => {
    expect(parseClientMessage('{"type":"start"}')).toEqual({ type: 'start' })
    expect(parseClientMessage('{"type":"hello","token":"abc"}')).toEqual({
      type: 'hello',
      token: 'abc',
    })
    expect(parseClientMessage('{"type":"add-bot","team":"a","locale":"fr"}')).toBeNull()
    expect(parseClientMessage('{"type":"rematch"}')).toBeNull()
    expect(parseClientMessage('{"type":"hack"}')).toBeNull()
    expect(parseClientMessage('[1,2]')).toBeNull()
    expect(parseClientMessage('não é json')).toBeNull()
    expect(parseClientMessage(`{"type":"start","x":"${'a'.repeat(5000)}"}`)).toBeNull()
  })

  it('40 mensagens a cada 10 s por conexão', () => {
    const limiter = new RateLimiter(MESSAGE_LIMIT.count, MESSAGE_LIMIT.windowMs)
    for (let i = 0; i < 40; i++) expect(limiter.allow('c1', 0)).toBe(true)
    expect(limiter.allow('c1', 9_999)).toBe(false)
    expect(limiter.allow('c2', 9_999)).toBe(true)
    expect(limiter.allow('c1', 10_000)).toBe(true)
  })

  it('prazos padrão: bot assume em cerca de 20 s', () => {
    expect(DEFAULT_TIMINGS.takeoverMs).toBe(20_000)
  })
})

describe('sair, encerrar e fechar', () => {
  it('sair na partida: um bot assume na hora e para sempre (o token não volta)', () => {
    let r = started()
    const out = must(leave(def, r, 's2', 5, T))
    expect(out.notices).toEqual([{ type: 'bot-took-over', seat: 's2' }])
    expect(out.closed).toBeUndefined()
    r = out.record
    expect(r.seats[1]).toMatchObject({ kind: 'bot', presence: 'bot', tokenHash: null })
    expect(reconnect(r, 'hash-2', 6).error).toBe('unknownToken')
    // na vez dele, o bot joga
    r = must(act(def, r, 's1', { type: 'add', n: 1 }, 7, T)).record
    expect(r.nextBotAt).toBe(7 + T.botStepMs)
    expect(must(tick(def, r, 7 + T.botStepMs, T)).events[0]).toMatchObject({ seat: 's2' })
  })

  it('quem sai na própria vez é substituído pelo bot sem esperar o prazo', () => {
    const r = must(leave(def, started(), 's1', 5, T)).record
    expect(r.nextBotAt).toBe(5 + T.botStepMs)
    expect(r.seats[0]?.takeoverAt).toBeNull()
  })

  it('o anfitrião que sai passa o comando à próxima pessoa', () => {
    const r = must(leave(def, started(), 's1', 5, T)).record
    expect(r.host).toBe('s2')
  })

  it('sem nenhuma pessoa na partida, a sala acaba', () => {
    let r = started()
    r = must(leave(def, r, 's1', 5, T)).record
    r = must(leave(def, r, 's2', 6, T)).record
    const last = must(leave(def, r, 's3', 7, T))
    expect(last.closed).toBe('everyone-left')
  })

  it('no lobby, sair só libera o assento (a sala continua esperando)', () => {
    let r = lobby(true)
    for (const seat of ['s1', 's2', 's3']) r = must(leave(def, r, seat, 5, T)).record
    expect(r.seats).toEqual([])
    expect(leave(def, r, 's1', 6, T).error).toBe('invalidTarget')
    expect(leave(def, r, TABLE_SEAT, 6, T).error).toBe('invalidTarget')
  })

  it('só o anfitrião encerra a partida em andamento; todos voltam ao lobby', () => {
    const r = started(true)
    expect(endGame(r, 's2', 5).error).toBe('onlyHost')
    expect(endGame(r, TABLE_SEAT, 5).error).toBe('onlyHost')
    const out = must(endGame(r, 's1', 5))
    expect(out.notices).toEqual([{ type: 'game-ended', by: 's1' }])
    expect(out.record).toMatchObject({ status: 'lobby', game: null, bot: null, nextBotAt: null })
    expect(endGame(out.record, 's1', 6).error).toBe('notPlaying')
  })

  it('só a mesa fecha a sala', () => {
    const r = started(true)
    expect(closeRoom(r, 's1', 5).error).toBe('onlyTable')
    expect(closeRoom(started(false), TABLE_SEAT, 5).error).toBe('onlyTable')
    expect(must(closeRoom(r, TABLE_SEAT, 5)).closed).toBe('table-closed')
  })

  it('as mensagens novas são aceitas', () => {
    expect(parseClientMessage('{"type":"end-game"}')).toEqual({ type: 'end-game' })
    expect(parseClientMessage('{"type":"close-room"}')).toEqual({ type: 'close-room' })
  })
})
