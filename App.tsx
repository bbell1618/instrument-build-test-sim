import { useMemo, useState } from 'react'
import {
  Activity,
  ArrowRight,
  ChartColumn,
  Copy,
  Coins,
  GitCompareArrows,
  Layers,
  Play,
  RotateCcw,
  Target,
  Pencil,
} from 'lucide-react'
import { Dialog, Layout } from './Layout'
import { simulate, baseline, type Stage, type Result } from './simulation'
import { Station } from './Station'
import { Histogram } from './Histogram'

const guide = (
  <>
    <h3>Compare one change</h3>
    <p>
      Scenario B starts with a second calibration station. Edit either line, then compare the same
      batch on both. Run a new seed to check sensitivity.
    </p>
    <h3>Queue model</h3>
    <p>
      Units arrive every 15 minutes on average with exponential gaps. Work goes to the first
      available parallel station. Each attempt takes the cycle time ±20% uniformly. A failed unit
      repeats there until it passes or exhausts the retry limit and is scrapped.
    </p>
    <h3>Reading the run</h3>
    <p>
      Throughput counts good units per elapsed hour. Average work in progress includes queued and
      active units until pass or scrap. The busiest station group by utilization is marked as the
      bottleneck. Rolled throughput yield multiplies all first-pass probabilities.
    </p>
    <h3>Cost assumptions</h3>
    <p>
      Each repeat minute costs $1.50. Scrap costs $450 per unit. Cycle times include waiting and
      retries for completed units only.
    </p>
  </>
)
const initial = [baseline, baseline.map((s, i) => (i === 2 ? { ...s, stations: 2 } : s))]
const money = (n: number) => '$' + Math.round(n).toLocaleString('en-US')
const metrics = [
  {
    label: 'Throughput',
    icon: Activity,
    value: (r: Result) => r.throughput.toFixed(2),
    unit: 'units/hr',
  },
  { label: 'Avg. WIP', icon: Layers, value: (r: Result) => r.wip.toFixed(1), unit: 'units' },
  {
    label: 'Rolled throughput yield',
    icon: Target,
    value: (r: Result) => r.rty.toFixed(1) + '%',
    unit: '',
  },
  { label: 'Cost of poor quality', icon: Coins, value: (r: Result) => money(r.cost), unit: '' },
]
function Edit({
  stage,
  save,
  close,
}: {
  stage: Stage
  save: (s: Stage) => void
  close: () => void
}) {
  return (
    <Dialog close={close} title={stage.name}>
      <form
        className="grid gap-5"
        onSubmit={(e) => {
          e.preventDefault()
          const form = new FormData(e.currentTarget)
          save({
            ...stage,
            minutes: Number(form.get('minutes')),
            stations: Number(form.get('stations')),
            yieldPct: Number(form.get('yieldPct')),
            retries: Number(form.get('retries')),
          })
        }}
      >
        <label>
          Cycle time (min)
          <input
            name="minutes"
            type="number"
            min=".1"
            step=".1"
            max="600"
            required
            defaultValue={stage.minutes}
          />
        </label>
        <label>
          First-pass yield (%)
          <input
            name="yieldPct"
            type="number"
            min="0"
            max="100"
            step=".1"
            required
            defaultValue={stage.yieldPct}
          />
        </label>
        <label>
          Parallel stations
          <input
            name="stations"
            type="number"
            min="1"
            max="50"
            required
            defaultValue={stage.stations}
          />
        </label>
        <label>
          Rework limit (retries)
          <input
            name="retries"
            type="number"
            min="0"
            max="10"
            required
            defaultValue={stage.retries}
          />
        </label>
        <button className="primary">Save and run</button>
      </form>
    </Dialog>
  )
}
export default function App() {
  const [lines, setLines] = useState(initial)
  const [scenario, choose] = useState(0)
  const [compare, setCompare] = useState(false)
  const [edit, setEdit] = useState<number>()
  const [batch, run] = useState({ count: 250, seed: 42 })
  const [revision, setRevision] = useState(0)
  const results = useMemo(
    () => lines.map((line) => simulate(line, batch.count, batch.seed)),
    [lines, batch],
  )
  const line = lines[scenario],
    result = results[scenario]
  const changeLine = (stages: Stage[]) =>
    setLines(lines.map((s, i) => (i === scenario ? stages : s)))
  const switchTo = (i: number) => {
    choose(i)
    setCompare(false)
  }
  return (
    <Layout
      guide={guide}
      nav={
        <>
          <button aria-pressed={!compare} onClick={() => setCompare(false)}>
            <ChartColumn />
            Simulator
          </button>
          <button aria-pressed={compare} onClick={() => setCompare(true)}>
            <GitCompareArrows />
            Compare scenarios
          </button>
        </>
      }
    >
      <div className="intro">
        <div>
          <h1>{compare ? 'Scenario comparison' : 'Build & test simulator'}</h1>
          <p>
            {compare
              ? 'Both lines use the same arrivals and random draws.'
              : 'Simulate an instrument production line and find what limits output.'}
          </p>
        </div>
        <form
          key={revision}
          className="run"
          onSubmit={(e) => {
            e.preventDefault()
            const data = new FormData(e.currentTarget)
            run({ count: Number(data.get('count')), seed: Number(data.get('seed')) })
          }}
        >
          <label>
            Units
            <input
              name="count"
              type="number"
              required
              min="1"
              max="10000"
              defaultValue={batch.count}
            />
          </label>
          <label>
            Seed
            <input
              name="seed"
              type="number"
              required
              min="0"
              max="999999"
              defaultValue={batch.seed}
            />
          </label>
          <button className="primary">
            <Play fill="currentColor" />
            Run simulation
          </button>
        </form>
      </div>
      {compare ? (
        <section className="panel compare">
          <div>
            <h2>
              Batch of {batch.count} · Seed {batch.seed}
            </h2>
            {['A', 'B'].map((s, i) => (
              <button key={s} className="secondary" onClick={() => switchTo(i)}>
                <Pencil />
                Edit {s}
              </button>
            ))}
          </div>
          <div>
            <b>Metric</b>
            <b>Scenario A</b>
            <b>Scenario B</b>
          </div>
          {[
            ...metrics,
            { label: 'Bottleneck', unit: '', value: (r: Result) => r.bottleneck },
            {
              label: 'Passed / scrapped',
              unit: '',
              value: (r: Result) => r.cycles.length + ' / ' + r.scrap,
            },
          ].map((m) => (
            <div key={m.label}>
              <span>{m.label}</span>
              {results.map((r, i) => (
                <strong key={i}>
                  {m.value(r)} <small>{m.unit}</small>
                </strong>
              ))}
            </div>
          ))}
          <h2 className="mt-6">Station utilization</h2>
          {baseline.map((s, j) => (
            <div key={j}>
              <span>{s.name}</span>
              {results.map((r, i) => (
                <div key={i}>
                  {(100 * r.utilization[j]).toFixed(1)}% · {lines[i][j].stations} station
                  {lines[i][j].stations === 1 ? '' : 's'}
                  <meter value={r.utilization[j]} aria-label={s.name} />
                </div>
              ))}
            </div>
          ))}
        </section>
      ) : (
        <>
          <div className="metrics" aria-live="polite">
            {metrics.map(({ label, icon: Icon, value, unit }) => (
              <section key={label} className="panel">
                <div>
                  <Icon size={18} />
                  {label}
                </div>
                <strong>{value(result)}</strong> <span>{unit}</span>
              </section>
            ))}
          </div>
          <section className="panel my-5">
            <div className="line-head">
              <h2>Production line</h2>
              <div className="seg">
                {['A', 'B'].map((name, i) => (
                  <button key={i} aria-pressed={scenario === i} onClick={() => choose(i)}>
                    Scenario {name}
                  </button>
                ))}
              </div>
              <div className="flex gap-3 ml-auto">
                <button className="link" onClick={() => changeLine(lines[1 - scenario])}>
                  <Copy />
                  Copy from {scenario ? 'A' : 'B'}
                </button>
                <button
                  className="link"
                  onClick={() => {
                    changeLine(initial[scenario])
                    setRevision(revision + 1)
                  }}
                >
                  <RotateCcw />
                  Reset line
                </button>
              </div>
            </div>
            <div className="stations">
              {line.map((s, i) => {
                const bottleneck = s.name === result.bottleneck
                const pct = (result.utilization[i] * 100).toFixed(1) + '%'
                return (
                  <button
                    key={i}
                    onClick={() => setEdit(i)}
                    className={bottleneck ? 'limit' : ''}
                  >
                    <span className="sr-only">Edit </span>
                    <span className="station-head">
                      <b>0{i + 1}</b>
                      {bottleneck && <em>Bottleneck</em>}
                      <Pencil />
                    </span>
                    <Station index={i} />
                    <strong>{s.name}</strong>
                    <span>
                      {s.minutes} min · {s.stations} station{s.stations !== 1 ? 's' : ''}
                    </span>
                    <span>
                      {s.yieldPct}% FPY · {s.retries} {s.retries === 1 ? 'retry' : 'retries'}
                    </span>
                    <span className="util">
                      Utilization <b>{pct}</b>
                    </span>
                    <span className="track">
                      <span style={{ width: pct }} />
                    </span>
                    {i < 4 && <ArrowRight className="arrow" />}
                  </button>
                )
              })}
            </div>
            <div className="flex flex-wrap justify-between gap-1 mt-4">
              <small>Select a stage to edit · FPY = first-pass yield</small>
              <small role="status">
                {batch.count} unit{batch.count === 1 ? '' : 's'} · Seed {batch.seed} ·{' '}
                {(result.elapsed / 60).toFixed(1)} hours elapsed
              </small>
            </div>
          </section>
          {edit !== undefined && (
            <Edit
              stage={line[edit]}
              close={() => setEdit(undefined)}
              save={(stage) => {
                changeLine(line.map((s, i) => (i === edit ? stage : s)))
                setEdit(undefined)
              }}
            />
          )}
        </>
      )}
      <div className="bottom">
        {compare ? (
          results.map((r, i) => (
            <div key={i}>
              <h2 className="my-4">Scenario {i ? 'B' : 'A'}</h2>
              <Histogram cycles={r.cycles} />
            </div>
          ))
        ) : (
          <>
            <Histogram cycles={result.cycles} />
            <section className="panel">
              <h2>Quality breakdown</h2>
              <div className="quality">
                {[
                  ['Completed units', result.cycles.length],
                  ['Rework attempts', result.rework],
                  ['Scrapped units', result.scrap],
                  ['Rework cost', money(result.reworkCost)],
                  ['Scrap cost', money(result.scrapCost)],
                ].map(([k, v]) => (
                  <div key={k}>
                    <span>{k}</span>
                    <strong>{v}</strong>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </Layout>
  )
}
