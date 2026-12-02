import { describe, expect, it } from 'vitest'
import { SOUND_NOTES, SoundPlayer } from '../src/lib/sound/synth.ts'
import { soundsFor } from '../src/lib/sound/table-sounds.ts'

describe('sons da mesa', () => {
  it('botão posto, corte, começo e fim', () => {
    expect(soundsFor([{ type: 'game-started', first: 's1' }])).toEqual(['start'])
    expect(
      soundsFor([
        { type: 'button-placed', seat: 's1', team: 'plum', cell: 3, patchId: 1 },
        { type: 'hand-refilled', seat: 's1', count: 1 },
      ]),
    ).toEqual(['placed'])
    expect(
      soundsFor([{ type: 'button-cut', seat: 's2', victim: 'plum', cell: 3, patchId: 100 }]),
    ).toEqual(['cut'])
    expect(soundsFor([{ type: 'game-finished', result: { kind: 'draw' } }])).toEqual(['draw'])
    expect(soundsFor([{ type: 'turn-passed', next: 's2' }])).toEqual([])
  })

  it('a costura troca o som do botão e vem antes da vitória; duas costuras tocam uma vez', () => {
    expect(
      soundsFor([
        { type: 'button-placed', seat: 's1', team: 'plum', cell: 3, patchId: 1 },
        { type: 'seam-formed', team: 'plum', cells: [1, 2, 3, 4, 5], seams: 1 },
        { type: 'seam-formed', team: 'plum', cells: [3, 13, 23, 33, 43], seams: 2 },
        { type: 'game-finished', result: { kind: 'win', team: 'plum' } },
      ]),
    ).toEqual(['seam', 'win'])
  })

  it('a costura tem 5 notas subindo (os 5 botões)', () => {
    const freqs = SOUND_NOTES.seam.map((n) => n.freq)
    expect(freqs).toHaveLength(5)
    expect([...freqs].sort((a, b) => a - b)).toEqual(freqs)
  })
})

/** Contexto de áudio falso: conta as notas tocadas. */
function fakeContext(state: AudioContextState) {
  const started: number[] = []
  const param = () => ({
    setValueAtTime: () => undefined,
    exponentialRampToValueAtTime: () => undefined,
  })
  const context = {
    state,
    currentTime: 0,
    destination: {},
    resume: () => {
      context.state = 'running'
      return Promise.resolve()
    },
    close: () => Promise.resolve(),
    createGain: () => ({ gain: param(), connect: () => undefined }),
    createOscillator: () => ({
      type: 'sine',
      frequency: param(),
      connect: () => undefined,
      start: (at: number) => started.push(at),
      stop: () => undefined,
    }),
  }
  return { context: context as unknown as AudioContext, started, raw: context }
}

describe('tocador', () => {
  it('toca as notas quando o áudio está liberado', () => {
    const fake = fakeContext('running')
    const player = new SoundPlayer(true, () => fake.context)
    player.play(['placed', 'seam'])
    expect(fake.started).toHaveLength(1 + 5)
  })

  it('fica mudo com o som desligado, antes do gesto da pessoa ou sem Web Audio', () => {
    const off = fakeContext('running')
    new SoundPlayer(false, () => off.context).play(['seam'])
    expect(off.started).toHaveLength(0)

    const locked = fakeContext('suspended')
    const player = new SoundPlayer(true, () => locked.context)
    player.play(['seam'])
    expect(locked.started).toHaveLength(0)
    player.unlock()
    expect(locked.raw.state).toBe('running')
    player.play(['seam'])
    expect(locked.started).toHaveLength(5)

    expect(() => {
      new SoundPlayer(true, () => null).play(['win'])
    }).not.toThrow()
  })
})
