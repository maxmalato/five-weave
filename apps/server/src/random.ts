/**
 * Aleatoriedade do servidor: sempre `crypto.getRandomValues` (fonte do ambiente). Sementes,
 * tokens, códigos de sala e apelidos sorteados vêm daqui. Nada disso vai para log.
 */

export const randomUint32 = (): number => crypto.getRandomValues(new Uint32Array(1))[0] ?? 0

export const randomByte = (): number => crypto.getRandomValues(new Uint8Array(1))[0] ?? 0

/** Inteiro de 0 a max − 1, sem viés (descarta o resto da divisão). */
export function randomInt(max: number): number {
  if (max <= 1) return 0
  const limit = 2 ** 32 - (2 ** 32 % max)
  for (;;) {
    const value = randomUint32()
    if (value < limit) return value % max
  }
}

/** Token de assento ou de mesa: 32 bytes aleatórios em base64url. Entregue uma vez ao aparelho. */
export function newToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32))
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
}

/** O servidor guarda só o SHA-256 do token. */
export async function hashToken(token: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token))
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
}
