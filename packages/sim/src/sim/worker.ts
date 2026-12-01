/** Worker: joga um lote de partidas de um cenário e devolve os registros. */
import { parentPort, workerData } from 'node:worker_threads'
import { runGame, type GameRecord, type Scenario, type SimData } from './run-game.ts'

interface Job {
  readonly scenario: Scenario
  readonly data: SimData
  readonly baseSeed: number
  readonly from: number
  readonly to: number
}

const job = workerData as Job
const records: GameRecord[] = []
for (let i = job.from; i < job.to; i++) {
  records.push(runGame(job.scenario, job.data, (job.baseSeed + i) >>> 0, i))
}
parentPort?.postMessage(records)
