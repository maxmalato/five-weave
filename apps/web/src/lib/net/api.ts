import type { CreateRoomResponse, RoomInfo } from '@five-weave/protocol'

/** Erro com o código que o servidor devolveu ("notFound", "tooManyRequests"...). */
export class ApiError extends Error {
  readonly code: string
  constructor(code: string) {
    super(code)
    this.code = code
  }
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, { cache: 'no-store', ...init })
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null
    throw new ApiError(body?.error ?? `http${String(response.status)}`)
  }
  return (await response.json()) as T
}

/** A mesa cria a sala e recebe o token dela. */
export const createRoom = (): Promise<CreateRoomResponse> =>
  call<CreateRoomResponse>('/api/rooms', { method: 'POST' })

/** Resumo da sala para a tela "Entrar" (quantos assentos, se já começou). */
export const roomInfo = (code: string): Promise<RoomInfo> =>
  call<RoomInfo>(`/api/rooms/${encodeURIComponent(code)}`)

export function socketUrl(code: string): string {
  const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:'
  return `${protocol}//${location.host}/api/rooms/${encodeURIComponent(code)}/ws`
}
