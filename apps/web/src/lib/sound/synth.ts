import type { SoundKind } from './table-sounds.ts'

/**
 * Sons originais, sintetizados na hora pelo navegador (Web Audio): sem arquivos de áudio e
 * sem dependência. Cada som é uma sequência curta de notas com envelope (ataque rápido e
 * queda suave), em volume baixo.
 */

interface Note {
  /** Atraso a partir do começo do som (s). */
  readonly at: number
  readonly freq: number
  readonly duration: number
  readonly type: OscillatorType
  readonly gain: number
  /** Frequência final (desliza até ela): dá o "toc" de madeira e o "zip" da tesoura. */
  readonly to?: number
}

const C5 = 523.25
const E5 = 659.25
const G5 = 783.99
const C6 = 1046.5
const E6 = 1318.51

/** As notas de cada som. A costura sobe em 5 notas: os 5 botões ligados pelo fio. */
export const SOUND_NOTES: Readonly<Record<SoundKind, readonly Note[]>> = {
  start: [
    { at: 0, freq: G5, duration: 0.18, type: 'sine', gain: 0.18 },
    { at: 0.14, freq: C6, duration: 0.3, type: 'sine', gain: 0.18 },
  ],
  placed: [{ at: 0, freq: 620, to: 380, duration: 0.12, type: 'triangle', gain: 0.32 }],
  cut: [
    { at: 0, freq: 2400, to: 1400, duration: 0.05, type: 'square', gain: 0.07 },
    { at: 0.07, freq: 2600, to: 1500, duration: 0.05, type: 'square', gain: 0.07 },
  ],
  seam: [C5, E5, G5, C6, E6].map((freq, i) => ({
    at: i * 0.09,
    freq,
    duration: 0.22,
    type: 'triangle' as const,
    gain: 0.22,
  })),
  win: [
    ...[C5, E5, G5].map((freq, i) => ({
      at: 0.5 + i * 0.12,
      freq,
      duration: 0.2,
      type: 'triangle' as const,
      gain: 0.2,
    })),
    ...[C5, E5, G5, C6].map((freq) => ({
      at: 0.9,
      freq,
      duration: 0.9,
      type: 'sine' as const,
      gain: 0.1,
    })),
  ],
  draw: [
    { at: 0, freq: G5, duration: 0.3, type: 'sine', gain: 0.16 },
    { at: 0.28, freq: E5, duration: 0.5, type: 'sine', gain: 0.16 },
  ],
}

type AudioContextClass = new () => AudioContext

/** O construtor do contexto de áudio (com o nome antigo do WebKit), se existir. */
export function audioContextClass(): AudioContextClass | null {
  const w = window as unknown as {
    AudioContext?: AudioContextClass
    webkitAudioContext?: AudioContextClass
  }
  return w.AudioContext ?? w.webkitAudioContext ?? null
}

/**
 * Toca os sons da mesa. O navegador só libera o áudio depois de um gesto (toque, clique ou
 * tecla); `unlock` deve ser chamado nesses momentos. Sem Web Audio (TV antiga), fica mudo.
 */
export class SoundPlayer {
  enabled: boolean
  private context: AudioContext | null = null
  private readonly create: () => AudioContext | null

  constructor(enabled: boolean, create: () => AudioContext | null = defaultContext) {
    this.enabled = enabled
    this.create = create
  }

  /** Cria ou retoma o contexto de áudio (chame num gesto da pessoa). */
  unlock(): void {
    if (!this.enabled) return
    this.context ??= this.create()
    if (this.context?.state === 'suspended') void this.context.resume().catch(() => undefined)
  }

  play(kinds: readonly SoundKind[]): void {
    if (!this.enabled || kinds.length === 0) return
    this.context ??= this.create()
    const context = this.context
    if (context?.state !== 'running') return
    let offset = context.currentTime + 0.02
    for (const kind of kinds) {
      const notes = SOUND_NOTES[kind]
      for (const note of notes) playNote(context, note, offset)
      offset += Math.max(...notes.map((n) => n.at + n.duration)) + 0.05
    }
  }

  dispose(): void {
    void this.context?.close().catch(() => undefined)
    this.context = null
  }
}

function defaultContext(): AudioContext | null {
  const Context = audioContextClass()
  try {
    return Context === null ? null : new Context()
  } catch {
    return null
  }
}

function playNote(context: AudioContext, note: Note, start: number): void {
  const at = start + note.at
  const oscillator = context.createOscillator()
  const gain = context.createGain()
  oscillator.type = note.type
  oscillator.frequency.setValueAtTime(note.freq, at)
  if (note.to !== undefined)
    oscillator.frequency.exponentialRampToValueAtTime(note.to, at + note.duration)
  gain.gain.setValueAtTime(0.0001, at)
  gain.gain.exponentialRampToValueAtTime(note.gain, at + 0.01)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + note.duration)
  oscillator.connect(gain)
  gain.connect(context.destination)
  oscillator.start(at)
  oscillator.stop(at + note.duration + 0.02)
}
