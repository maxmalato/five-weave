/**
 * Tokens guardados no próprio aparelho (para voltar à sala depois de cair ou recarregar).
 * O token é a única "senha" do assento: fica só neste aparelho e o servidor guarda só o hash.
 * A sala expira em 12 h; o token antigo deixa de valer sozinho. Tudo em try/catch: em janela
 * anônima ou com o armazenamento bloqueado, o jogo continua (só não volta sozinho).
 */
const PREFIX = 'five-weave:'

function read(key: string): string | null {
  try {
    return localStorage.getItem(PREFIX + key)
  } catch {
    return null
  }
}

function write(key: string, value: string | null): void {
  try {
    if (value === null) localStorage.removeItem(PREFIX + key)
    else localStorage.setItem(PREFIX + key, value)
  } catch {
    // sem armazenamento: segue sem lembrar
  }
}

export type Role = 'table' | 'seat'

export const loadToken = (role: Role, code: string): string | null => read(`${role}:${code}`)
export const saveToken = (role: Role, code: string, token: string | null): void => {
  write(`${role}:${code}`, token)
}

/** A mesa lembra se o som está ligado (padrão: ligado). */
export const loadSoundOn = (): boolean => read('sound') !== 'off'
export const saveSoundOn = (on: boolean): void => {
  write('sound', on ? 'on' : 'off')
}

/** A mesa lembra a última sala que abriu (recarregar a página não cria outra sala). */
export const loadTableRoom = (): string | null => read('table-room')
export const saveTableRoom = (code: string | null): void => {
  write('table-room', code)
}
