import { expect, it } from 'vitest'
import { simulate, baseline } from './simulation'
const perfect = { ...baseline[0], yieldPct: 100, stations: 1 }

it('replays a paired experiment and varies with the seed', () => {
  const run = simulate(baseline, 200, 3)
  expect(run).toEqual(simulate(baseline, 200, 3))
  expect(run.cycles).not.toEqual(simulate(baseline, 200, 4).cycles)
  expect(run.scrap + run.cycles.length).toBe(200)
  expect(run.utilization.every((u) => u <= 1 && u >= 0)).toBe(true)
  expect(run.rty).toBeCloseTo(100 * 0.98 * 0.96 * 0.89 * 0.97 * 0.98)
})
it('integrates WIP and throughput over elapsed minutes', () => {
  const r = simulate([perfect], 1, 1)
  expect(r.wip).toBe(1)
  expect(r.throughput * r.elapsed).toBeCloseTo(60)
  expect(r.cost).toBe(0)
  expect(r.cycles[0]).toBe(r.elapsed)
})
it('stops after the last failed retry, charging only extra service and scrap', () => {
  const r = simulate([{ ...perfect, yieldPct: 0, retries: 2 }, perfect], 1, 2)
  expect(r.scrap).toBe(1)
  expect(r.rework).toBe(2)
  expect(r.reworkCost).toBeGreaterThanOrEqual(48)
  expect(r.reworkCost).toBeLessThanOrEqual(72)
  expect(r.cost).toBeCloseTo(r.reworkCost + 450)
  expect(r.utilization).toEqual([1, 0])
  expect(r.throughput).toBe(0)
})
it('parallel capacity relieves a constrained station', () => {
  const station = { ...perfect, minutes: 90 }
  const a = simulate([station], 100, 1)
  const b = simulate([{ ...station, stations: 2 }], 100, 1)
  expect(b.throughput).toBeGreaterThan(a.throughput)
  expect(b.wip).toBeLessThan(a.wip)
})
