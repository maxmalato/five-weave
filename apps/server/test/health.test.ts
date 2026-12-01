import { describe, expect, it } from 'vitest'
import worker from '../src/index.ts'

const base = 'https://example.com'

describe('worker (fundação)', () => {
  it('responde à rota de saúde', async () => {
    const response = worker.fetch(new Request(`${base}/health`))
    expect(response.status).toBe(200)
    expect(response.headers.get('cache-control')).toBe('no-store')
    expect(await response.json()).toEqual({ ok: true })
  })

  it('devolve 404 para outras rotas', () => {
    expect(worker.fetch(new Request(`${base}/qualquer`)).status).toBe(404)
  })

  it('devolve 404 para outro método na rota de saúde', () => {
    expect(worker.fetch(new Request(`${base}/health`, { method: 'POST' })).status).toBe(404)
  })
})
