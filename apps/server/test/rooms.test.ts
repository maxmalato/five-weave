// Salas de ponta a ponta no runtime dos Workers: criar, entrar, lobby, partida até o fim,
// recusa de quem não tem a vez, vazamento, desconexão com bot e volta, mesa que cai e volta,
// 12 conexões e limites.
import { env } from 'cloudflare:workers'
import { runInDurableObject } from 'cloudflare:test'
import type { GameState, SeatView } from '@five-weave/engine'
import { describe, expect, it } from 'vitest'
import {
  anyAction,
  api,
  connect,
  createRoom,
  isError,
  isNotice,
  isType,
  join,
  must,
  newIp,
  type Client,
} from './helpers.ts'

const seatViewOf = (game: unknown): SeatView => game as SeatView

/** Mesa + pessoas, uma por linha (a 1ª é a anfitriã). */
async function room(names: readonly string[]) {
  const { code, tableToken } = await createRoom()
  const table = await connect(code, 'mesa')
  table.send({ type: 'hello', token: tableToken })
  expect((await table.waitFor(isType('welcome'))).seat).toBe('table')
  const phones: Client[] = []
  const seats: { seat: string; token: string }[] = []
  for (const name of names) {
    const phone = await connect(code, name)
    seats.push(await join(phone, name))
    phones.push(phone)
  }
  return { code, tableToken, table, phones, seats }
}

/** Joga até o fim: cada celular, na sua vez, manda uma jogada legal lida da própria visão. */
async function playToEnd(table: Client, bySeat: Map<string, Client>, maxMoves = 400) {
  for (let i = 0; i < maxMoves; i++) {
    const { game } = await table.latest((r, g) => r.status !== 'lobby' && g !== null)
    if (game === null || game.status === 'finished') return game
    const phone = bySeat.get(game.current)
    if (phone === undefined) {
      // vez de bot: espera a jogada
      await table.latest(
        (_, g) => g !== null && (g.turn !== game.turn || g.swapped !== game.swapped),
      )
      continue
    }
    const mine = await phone.latest(
      (_, g) => g !== null && g.turn === game.turn && g.swapped === game.swapped,
    )
    phone.send({ type: 'action', action: anyAction(seatViewOf(mine.game)) })
    await table.latest(
      (_, g) =>
        g !== null &&
        (g.turn !== game.turn || g.swapped !== game.swapped || g.status === 'finished'),
    )
  }
  throw new Error('a partida não terminou')
}

async function stateOf(code: string): Promise<GameState | null> {
  const stub = env.ROOMS.get(env.ROOMS.idFromName(code))
  return runInDurableObject(
    stub,
    (instance) => (instance as unknown as { record: { game: GameState | null } }).record.game,
  )
}

describe('rotas', () => {
  it('responde à saúde e devolve 404 para o resto', async () => {
    const health = await api('/api/health')
    expect(health.status).toBe(200)
    expect(health.headers.get('cache-control')).toBe('no-store')
    expect(await health.json()).toEqual({ ok: true, protocol: 1 })
    expect((await api('/api/qualquer')).status).toBe(404)
    expect((await api('/api/rooms/XXXXXX')).status).toBe(404)
    expect((await api('/api/rooms/curto')).status).toBe(404)
    expect((await api('/api/rooms', { method: 'GET' })).status).toBe(405)
  })

  it('cria a sala com código de 6 caracteres e um token só para a mesa', async () => {
    const { code, tableToken } = await createRoom()
    expect(code).toMatch(/^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{6}$/)
    expect(tableToken?.length ?? 0).toBeGreaterThanOrEqual(40)
    const info = await api(`/api/rooms/${code.toLowerCase()}`)
    expect(await info.json()).toEqual({
      code,
      status: 'lobby',
      seats: 0,
      maxSeats: 12,
      mode: 'table',
    })
  })

  /**
   * O limite da Cloudflare conta em janelas fixas de 60 s: se as tentativas caem na virada de
   * uma janela, a contagem recomeça. Por isso o teste aceita até 2 janelas antes do bloqueio,
   * mas exige que ele venha e que antes dele passem pelo menos `limit` tentativas.
   */
  async function attemptsUntilBlocked(limit: number, request: () => Promise<Response>) {
    const statuses: number[] = []
    for (let i = 0; i <= 2 * limit; i++) {
      const status = (await request()).status
      statuses.push(status)
      if (status === 429) break
    }
    return statuses
  }

  it('limita a criação de salas por endereço', async () => {
    const ip = newIp()
    const statuses = await attemptsUntilBlocked(10, () => api('/api/rooms', { method: 'POST' }, ip))
    expect(statuses.at(-1)).toBe(429)
    expect(statuses.slice(0, -1).every((s) => s === 201)).toBe(true)
    expect(statuses.length - 1).toBeGreaterThanOrEqual(10)
  })

  it('limita as tentativas de entrar (adivinhar códigos) por endereço', async () => {
    const ip = newIp()
    const statuses = await attemptsUntilBlocked(120, () => api('/api/rooms/ABCDEF', {}, ip))
    expect(statuses.at(-1)).toBe(429)
    expect(statuses.slice(0, -1).every((s) => s === 404)).toBe(true)
    expect(statuses.length - 1).toBeGreaterThanOrEqual(120)
  })
})

describe('lobby', () => {
  it('entra, recusa nome impróprio ou repetido, e só o anfitrião comanda', async () => {
    const { code, table, phones } = await room(['Ana', 'Bruno'])
    const [ana, bruno] = phones as [Client, Client]
    const intruder = await connect(code, 'intruso')
    intruder.send({ type: 'hello', name: 'merda' })
    await intruder.waitFor(isError('invalidName'))
    intruder.send({ type: 'hello', name: 'ana' })
    await intruder.waitFor(isError('nameTaken'))
    intruder.send({ type: 'start' })
    await intruder.waitFor(isError('notJoined'))

    bruno.send({ type: 'add-bot', team: 'graphite', locale: 'pt-BR' })
    await bruno.waitFor(isError('onlyHost'))
    ana.send({ type: 'start' })
    await ana.waitFor(isError('cannotStart'))
    ana.send({ type: 'add-bot', team: 'graphite', locale: 'pt-BR' })
    const { room: view } = await table.latest((r) => r.seats.length === 3)
    expect(view.host).toBe('s1')
    expect(view.startProblem).toBeNull()
    expect(view.seats.map((s) => [s.profile, s.kind])).toEqual([
      ['plum', 'human'],
      ['ivory', 'human'],
      ['graphite', 'bot'],
    ])
    expect(view.seats[2]?.name).toMatch(/^Bot /)

    ana.send({ type: 'set-team', seat: 's2', team: 'graphite' })
    await table.latest((r) => r.startProblem === 'invalidTeams')
    ana.send({ type: 'set-team', seat: 's2', team: 'ivory' })
    ana.send({ type: 'rename-seat', seat: 's2', locale: 'en' })
    await table.latest((r) => r.seats[1]?.name !== 'Bruno' && r.startProblem === null)
    table.send({ type: 'start' })
    await table.waitFor(isError('tableCannotPlay'))
  })

  it('anfitrião que sai passa o comando ao seguinte', async () => {
    const { table, phones } = await room(['Ana', 'Bruno', 'Carla'])
    await table.latest((r) => r.seats.length === 3)
    phones[0]?.send({ type: 'leave' })
    const { room: view } = await table.latest((r) => r.seats.length === 2)
    expect(view.host).toBe('s2')
  })

  it('recusa mensagens inválidas e mais de 40 em 10 s por conexão', async () => {
    const { phones } = await room(['Ana'])
    const ana = must(phones[0])
    ana.ws.send('isto não é json')
    await ana.waitFor(isError('badMessage'))
    for (let i = 0; i < 45; i++) ana.send({ type: 'resync' })
    await ana.waitFor(isError('tooManyMessages'))
  })
})

describe('partida', () => {
  it('joga até o fim; ação fora da vez e da mesa são recusadas; nenhuma mensagem vaza', async () => {
    const { code, table, phones, seats } = await room(['Ana', 'Bruno', 'Carla'])
    const bySeat = new Map(seats.map((s, i) => [s.seat, must(phones[i])]))
    phones[0]?.send({ type: 'start' })
    const { game: first } = await table.latest((r) => r.status === 'playing')
    expect(first?.viewer).toBe('table')

    // quem não tem a vez é recusado; a mesa não joga
    const other = must(seats.find((s) => s.seat !== first?.current))
    const otherPhone = must(bySeat.get(other.seat))
    const otherView = await otherPhone.latest((_, g) => g !== null)
    const action = { type: 'swap', patchId: seatViewOf(otherView.game).hand[0] }
    otherPhone.send({ type: 'action', action })
    await otherPhone.waitFor(isError('notYourTurn'))
    table.send({ type: 'action', action })
    await table.waitFor(isError('tableCannotPlay'))

    // gente nova não entra depois do começo
    const late = await connect(code, 'atrasado')
    late.send({ type: 'hello', name: 'Diego' })
    await late.waitFor(isError('gameStarted'))

    const last = await playToEnd(table, bySeat)
    expect(last?.status).toBe('finished')
    expect((await table.latest()).room.status).toBe('over')

    // vazamento: nenhuma mensagem traz mãos alheias, saco, semente, PRNG ou tokens
    const state = await stateOf(code)
    if (state === null) throw new Error('sem estado')
    const forbiddenKeys = ['"hands"', '"bag"', '"rng"', '"seed"', '"tokenHash"', '"bot":']
    const clients: [string, Client][] = [['table', table], ...bySeat.entries()]
    for (const [seat, client] of clients) {
      expect(client.all.length).toBeGreaterThan(10)
      for (const message of client.all) {
        const text = JSON.stringify(message)
        for (const key of forbiddenKeys) expect(text, `${seat}: ${key}`).not.toContain(key)
        for (const s of seats) if (s.seat !== seat) expect(text).not.toContain(s.token)
        if (message.type !== 'state' && message.type !== 'update') continue
        for (const event of message.type === 'update' ? message.events : []) {
          if (event.type === 'hand-refilled')
            expect(Object.keys(event).sort()).toEqual(['count', 'seat', 'type'])
        }
        const game = message.game
        if (game === null) continue
        if (seat === 'table') {
          expect(game.viewer).toBe('table')
          expect(text).not.toContain('"hand"')
          expect(text).not.toContain('"legal"')
        } else {
          expect(game.viewer).toBe('seat')
          expect(seatViewOf(game).me).toBe(seat)
        }
      }
      if (seat !== 'table') {
        const { game } = await client.latest()
        expect(seatViewOf(game).hand).toEqual(state.hands[seat])
      }
    }

    // fim: revanche pela mesa (tablet), com a linha seguinte começando
    table.send({ type: 'rematch', swapTeams: false })
    const again = await table.latest((r, g) => r.status === 'playing' && g?.status === 'playing')
    expect(again.game?.seats.length).toBe(3)
    expect(again.game?.buttons.every((b) => b === null)).toBe(true)
  })

  it('caiu na própria vez: o bot assume, joga e a pessoa volta no início da própria vez', async () => {
    const { code, table, phones, seats } = await room(['Ana', 'Bruno', 'Carla'])
    phones[0]?.send({ type: 'start' })
    const { game } = await table.latest((r) => r.status === 'playing')
    const index = seats.findIndex((s) => s.seat === game?.current)
    const victim = must(phones[index])
    const { seat, token } = must(seats[index])
    victim.close()
    await table.waitFor(isNotice('player-away'))
    // prazo de teste: 300 ms; depois o bot joga a vez dela
    await table.waitFor(isNotice('bot-took-over'))
    await table.latest((r) => r.seats[index]?.presence === 'bot')
    await table.latest((_, g) => g !== null && g.current !== seat)

    // volta pelo token: retoma no início da própria vez seguinte
    const back = await connect(code, 'volta')
    back.send({ type: 'hello', token })
    expect((await back.waitFor(isType('welcome'))).seat).toBe(seat)
    const others = new Map(
      seats.flatMap((s, i) => (i === index ? [] : [[s.seat, must(phones[i])] as const])),
    )
    for (let i = 0; i < 30; i++) {
      const latest = await table.latest()
      if (latest.room.seats[index]?.presence === 'connected') break
      const current = latest.game?.current ?? ''
      const phone = others.get(current)
      if (phone === undefined) {
        await table.latest((_, g) => g !== null && g.turn !== latest.game?.turn, 3000)
        continue
      }
      const mine = await phone.latest((_, g) => g !== null && g.turn === latest.game?.turn)
      phone.send({ type: 'action', action: anyAction(seatViewOf(mine.game)) })
      await table.latest((_, g) => g !== null && g.turn !== latest.game?.turn)
    }
    await table.waitFor(isNotice('player-returned'))
    const { room: view, game: now } = await back.latest(
      (r) => r.seats[index]?.presence === 'connected',
    )
    expect(view.seats[index]?.presence).toBe('connected')
    expect(now?.current).toBe(seat)
    expect(await stateOf(code)).not.toBeNull()
  })

  it('mesa que cai não pausa a partida e volta com o próprio token', async () => {
    const { code, tableToken, table, phones } = await room(['Ana', 'Bruno', 'Carla'])
    const ana = must(phones[0])
    ana.send({ type: 'start' })
    await table.latest((r) => r.status === 'playing')
    table.close()
    await ana.waitFor(isNotice('table-away'))
    await ana.latest((r) => r.table?.connected === false)
    const tv = await connect(code, 'nova mesa')
    tv.send({ type: 'hello', token: tableToken })
    expect((await tv.waitFor(isType('welcome'))).seat).toBe('table')
    await ana.waitFor(isNotice('table-back'))
    const { game } = await tv.latest((r) => r.table?.connected === true)
    expect(game?.viewer).toBe('table')
  })
})

describe('carga', () => {
  it('12 celulares e a mesa conectados: 4-4-4, começa e todos recebem a própria visão', async () => {
    const names = [
      'Ana',
      'Bruno',
      'Carla',
      'Diego',
      'Elisa',
      'Fábio',
      'Gil',
      'Helô',
      'Ivo',
      'Júlia',
      'Kai',
      'Lia',
    ]
    const { table, phones, seats } = await room(names)
    const { room: lobby } = await table.latest((r) => r.seats.length === 12)
    expect(
      ['plum', 'ivory', 'graphite'].map((t) => lobby.seats.filter((s) => s.profile === t).length),
    ).toEqual([4, 4, 4])
    const extra = await connect(lobby.code, 'décimo terceiro')
    extra.send({ type: 'hello', name: 'Mia' })
    await extra.waitFor(isError('roomFull'))

    phones[0]?.send({ type: 'start' })
    await table.latest((r) => r.status === 'playing')
    for (const [i, phone] of phones.entries()) {
      const { game } = await phone.latest((r, g) => r.status === 'playing' && g !== null)
      expect(seatViewOf(game).me).toBe(seats[i]?.seat)
      expect(seatViewOf(game).hand.length).toBe(3)
    }
  })
})

describe('sair, encerrar e fechar', () => {
  it('quem sai na partida vira bot na hora; sem nenhuma pessoa, a sala acaba para todos', async () => {
    const { code, table, phones, seats } = await room(['Ana', 'Bruno', 'Carla'])
    const [ana, bruno, carla] = phones as [Client, Client, Client]
    ana.send({ type: 'start' })
    await table.latest((r) => r.status === 'playing')
    bruno.send({ type: 'leave' })
    await table.waitFor(isNotice('bot-took-over'))
    const { room: view } = await table.latest((r) => r.seats[1]?.kind === 'bot')
    expect(view.seats[1]?.presence).toBe('bot')
    // o token de quem saiu não vale mais
    const back = await connect(code, 'volta')
    back.send({ type: 'hello', token: must(seats[1]).token })
    await back.waitFor(isError('unknownToken'))

    ana.send({ type: 'leave' })
    await table.latest((r) => r.seats[0]?.kind === 'bot' && r.host === 's3')
    carla.send({ type: 'leave' })
    const closed = await table.waitFor(isType('closed'))
    expect(closed.reason).toBe('everyone-left')
    expect((await api(`/api/rooms/${code}`)).status).toBe(404)
  })

  it('o anfitrião encerra a partida e todos voltam ao lobby; os outros não podem', async () => {
    const { table, phones } = await room(['Ana', 'Bruno', 'Carla'])
    const [ana, bruno] = phones as [Client, Client, Client]
    ana.send({ type: 'start' })
    await table.latest((r) => r.status === 'playing')
    bruno.send({ type: 'end-game' })
    await bruno.waitFor(isError('onlyHost'))
    ana.send({ type: 'end-game' })
    const ended = await table.waitFor(isNotice('game-ended'))
    expect(ended.notice).toEqual({ type: 'game-ended', by: 's1' })
    const { room: view, game } = await bruno.latest((r) => r.status === 'lobby')
    expect(view.startProblem).toBeNull()
    expect(game).toBeNull()
  })

  it('a mesa fecha a sala ("Voltar"): os celulares recebem o aviso e a sala some', async () => {
    const { code, table, phones } = await room(['Ana'])
    const ana = must(phones[0])
    ana.send({ type: 'close-room' })
    await ana.waitFor(isError('onlyTable'))
    table.send({ type: 'close-room' })
    expect((await ana.waitFor(isType('closed'))).reason).toBe('table-closed')
    expect((await api(`/api/rooms/${code}`)).status).toBe(404)
  })
})

describe('modo online (cada um no próprio aparelho)', () => {
  it('cria a sala sem mesa; quem entra primeiro é o anfitrião e todos recebem a própria visão', async () => {
    const response = await api('/api/rooms', {
      method: 'POST',
      body: JSON.stringify({ mode: 'online' }),
    })
    expect(response.status).toBe(201)
    const created = await response.json<{ code: string; mode: string; tableToken: string | null }>()
    expect(created.mode).toBe('online')
    expect(created.tableToken).toBeNull()
    const info = await (await api(`/api/rooms/${created.code}`)).json<{ mode: string }>()
    expect(info.mode).toBe('online')

    const ana = await connect(created.code, 'Ana')
    await join(ana, 'Ana')
    const bruno = await connect(created.code, 'Bruno')
    await join(bruno, 'Bruno')
    const { room: lobby } = await ana.latest((r) => r.seats.length === 2)
    expect(lobby.host).toBe('s1')
    expect(lobby.table).toBeNull()

    // sem mesa, ninguém fecha a sala por ela
    ana.send({ type: 'close-room' })
    await ana.waitFor(isError('onlyTable'))

    ana.send({ type: 'add-bot', team: 'graphite', locale: 'pt-BR' })
    await ana.latest((r) => r.startProblem === null)
    ana.send({ type: 'start' })
    const { game } = await bruno.latest((r, g) => r.status === 'playing' && g !== null)
    expect(seatViewOf(game).me).toBe('s2')
    expect(seatViewOf(game).hand.length).toBeGreaterThan(0)
  })
})
