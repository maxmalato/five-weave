import { Worker } from 'node:worker_threads'
import type { GameRecord, Scenario, SimData } from './run-game.ts'

/** Joga `games` partidas do cenário em `workers` threads. Sementes fixas: baseSeed + índice. */
export async function simulateScenario(
  scenario: Scenario,
  data: SimData,
  games: number,
  workers: number,
  baseSeed: number,
): Promise<GameRecord[]> {
  const size = Math.ceil(games / workers)
  const jobs = Array.from({ length: workers }, (_, w) => ({
    from: w * size,
    to: Math.min(games, (w + 1) * size),
  })).filter((j) => j.from < j.to)
  const parts = await Promise.all(
    jobs.map(
      ({ from, to }) =>
        new Promise<GameRecord[]>((resolve, reject) => {
          const worker = new Worker(new URL('./worker.ts', import.meta.url), {
            workerData: { scenario, data, baseSeed, from, to },
          })
          worker.once('message', (records: GameRecord[]) => {
            resolve(records)
          })
          worker.once('error', reject)
        }),
    ),
  )
  return parts.flat()
}
