/**
 * Worker de entrada: cria salas, mostra o resumo pelo código e encaminha cada conexão para o
 * Durable Object da sala. O próprio Worker serve o site (apps/web/dist); só /api/* chega aqui.
 *
 * Limites por endereço (Rate Limiting da Cloudflare) dificultam adivinhar códigos de sala:
 * o endereço só serve de chave do limite, nunca é gravado nem registrado.
 */
import { newRoomCode, normalizeRoomCode } from '@five-weave/kit'
import { PROTOCOL_VERSION, parseRoomMode, type CreateRoomResponse } from '@five-weave/protocol'
import { hashToken, newToken, randomByte } from './random.ts'

export { Room } from './room.ts'

const json = (body: unknown, status = 200): Response =>
  Response.json(body, { status, headers: { 'cache-control': 'no-store' } })

/** Chave do limite: o endereço de quem chama (em memória da Cloudflare, nunca gravado). */
const clientKey = (request: Request): string => request.headers.get('CF-Connecting-IP') ?? 'local'

async function allowed(limiter: RateLimit, request: Request): Promise<boolean> {
  const { success } = await limiter.limit({ key: clientKey(request) })
  return success
}

export default {
  async fetch(request, env): Promise<Response> {
    const url = new URL(request.url)
    const path = url.pathname

    if (path === '/api/health') {
      if (request.method !== 'GET') return json({ error: 'methodNotAllowed' }, 405)
      return json({ ok: true, protocol: PROTOCOL_VERSION })
    }

    // Criar sala: POST /api/rooms { mode }. No modo mesa, quem cria é a mesa e recebe o token
    // dela (só ela conhece). No modo online, quem cria entra em seguida como primeira pessoa.
    if (path === '/api/rooms') {
      if (request.method !== 'POST') return json({ error: 'methodNotAllowed' }, 405)
      if (!(await allowed(env.CREATE_LIMITER, request)))
        return json({ error: 'tooManyRequests' }, 429)
      const body = (await request.json().catch(() => null)) as { mode?: unknown } | null
      const mode = parseRoomMode(body?.mode)
      const tableToken = mode === 'table' ? newToken() : null
      const tableHash = tableToken === null ? null : await hashToken(tableToken)
      for (let attempt = 0; attempt < 5; attempt++) {
        const code = newRoomCode(randomByte)
        const stub = env.ROOMS.get(env.ROOMS.idFromName(code))
        if (await stub.init(code, tableHash)) {
          return json({ code, mode, tableToken } satisfies CreateRoomResponse, 201)
        }
      }
      return json({ error: 'tryAgain' }, 503)
    }

    // Sala existente: GET /api/rooms/CÓDIGO (resumo) e /api/rooms/CÓDIGO/ws (conexão).
    const match = /^\/api\/rooms\/([^/]{1,16})(\/ws)?$/.exec(path)
    if (match !== null) {
      if (request.method !== 'GET') return json({ error: 'methodNotAllowed' }, 405)
      if (!(await allowed(env.JOIN_LIMITER, request)))
        return json({ error: 'tooManyRequests' }, 429)
      const code = normalizeRoomCode(decodeURIComponent(match[1] ?? ''))
      if (code === null) return json({ error: 'notFound' }, 404)
      const stub = env.ROOMS.get(env.ROOMS.idFromName(code))
      if (match[2] !== undefined) return stub.fetch(request)
      const info = await stub.info()
      return info === null ? json({ error: 'notFound' }, 404) : json(info)
    }

    return json({ error: 'notFound' }, 404)
  },
} satisfies ExportedHandler<Env>
