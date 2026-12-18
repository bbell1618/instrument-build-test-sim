import { randomStream } from './random'

export type Stage = {
  name: string
  minutes: number
  yieldPct: number
  retries: number
  stations: number
}
export const baseline: Stage[] = [
  { name: 'Sub-assembly', minutes: 20, yieldPct: 98, retries: 1, stations: 2 },
  { name: 'Final assembly', minutes: 24, yieldPct: 96, retries: 1, stations: 2 },
  { name: 'Calibration', minutes: 15, yieldPct: 89, retries: 2, stations: 1 },
  { name: 'Burn-in', minutes: 60, yieldPct: 97, retries: 1, stations: 5 },
  { name: 'Final QC', minutes: 9, yieldPct: 98, retries: 1, stations: 1 },
]

export function simulate(stages: Stage[], count: number, seed: number) {
  const random = randomStream(seed)
  let release = 0
  let queue = Array.from({ length: count }, (_, id) => {
    if (id) release += -15 * Math.log(1 - random())
    return { id, release, time: release }
  })
  let end = 0,
    residence = 0,
    rework = 0,
    repeatMinutes = 0
  const loads = stages.map((stage, index) => {
    const available = Array<number>(stage.stations).fill(0)
    let busy = 0
    // Reorder at each buffer. Parallel stations can finish out of order.
    queue.sort((a, b) => a.time - b.time || a.id - b.id)
    const passed: typeof queue = []
    for (const unit of queue) {
      const lane = available.indexOf(Math.min(...available))
      let time = Math.max(unit.time, available[lane])
      // Keep draws paired across scenarios even when a unit bypasses a retry.
      const draw = randomStream(
        seed ^ Math.imul(unit.id + 1, 0x9e3779b1) ^ Math.imul(index + 1, 0x85ebca6b),
      )
      let ok = false
      for (let attempt = 0; attempt <= stage.retries; attempt++) {
        const minutes = stage.minutes * (0.8 + 0.4 * draw())
        time += minutes
        busy += minutes
        if (attempt) {
          repeatMinutes += minutes
          rework++
        }
        if (draw() * 100 < stage.yieldPct) {
          ok = true
          break
        }
      }
      available[lane] = time
      unit.time = time
      end = Math.max(end, time)
      if (ok) passed.push(unit)
      else residence += time - unit.release
    }
    queue = passed
    return busy / stage.stations
  })
  const cycles = queue.map((unit) => unit.time - unit.release).sort((a, b) => a - b)
  residence += cycles.reduce((sum, x) => sum + x, 0)
  const scrap = count - queue.length
  const utilization = loads.map((load) => load / end)
  return {
    cycles,
    utilization,
    bottleneck: stages[loads.indexOf(Math.max(...loads))].name,
    throughput: (60 * cycles.length) / end,
    wip: residence / end,
    elapsed: end,
    rty: 100 * stages.reduce((p, s) => (p * s.yieldPct) / 100, 1),
    scrap,
    rework,
    reworkCost: repeatMinutes * 1.5,
    scrapCost: scrap * 450,
    cost: repeatMinutes * 1.5 + scrap * 450,
  }
}
export type Result = ReturnType<typeof simulate>
