/**
 * Ponto de entrada do Worker. Salas (Durable Objects), WebSocket e protocolo chegam na
 * Etapa 4. O servidor é a única fonte da verdade e só envia `viewFor`.
 */
export default {
  fetch(request: Request): Response {
    const url = new URL(request.url)
    if (request.method === 'GET' && url.pathname === '/health') {
      return Response.json({ ok: true }, { headers: { 'cache-control': 'no-store' } })
    }
    return new Response('Not found', { status: 404 })
  },
} satisfies ExportedHandler<Env>
