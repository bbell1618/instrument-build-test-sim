import { bin, quantileSorted } from 'd3-array'
import { scaleLinear } from 'd3-scale'

export function Histogram({ cycles }: { cycles: number[] }) {
  if (!cycles.length)
    return (
      <section className="panel">
        <h2>Cycle time distribution</h2>
        <p>No units passed final QC.</p>
      </section>
    )
  const x = scaleLinear()
    .domain([0, cycles[cycles.length - 1]])
    .nice(6)
    .range([38, 552])
  const max = x.domain()[1]
  const bins = bin()
    .domain([0, max])
    .thresholds(x.ticks(24).filter((v) => v > 0 && v < max))(cycles)
  const y = scaleLinear()
    .domain([0, Math.max(...bins.map((b) => b.length))])
    .nice(4)
    .range([166, 16])
  return (
    <section className="panel">
      <div className="flex justify-between items-center flex-wrap gap-2">
        <h2>Cycle time distribution</h2>
        <small>
          Median <strong>{Math.round(quantileSorted(cycles, 0.5)!)} min</strong> · P90{' '}
          <strong>{Math.round(quantileSorted(cycles, 0.9)!)} min</strong>
        </small>
      </div>
      <svg
        className="plot"
        viewBox="0 0 580 212"
        role="img"
        aria-label="Completed units by minutes from release to final QC"
      >
        {y
          .ticks(4)
          .filter(Number.isInteger)
          .map((t) => (
            <g key={t}>
              <path d={`M38 ${y(t)}h514`} stroke="#e0e6eb" strokeDasharray="4 3" />
              <text x="28" y={y(t) + 4} textAnchor="end">
                {t}
              </text>
            </g>
          ))}
        {bins.map((b) => (
          <rect
            key={b.x0}
            rx="2"
            x={x(b.x0!) + 1}
            width={x(b.x1!) - x(b.x0!) - 2}
            y={y(b.length)}
            height={166 - y(b.length)}
            fill="#159688"
          >
            <title>
              {b.x0}–{b.x1} min · {b.length} units
            </title>
          </rect>
        ))}
        {x.ticks(6).map((t) => (
          <text key={t} x={x(t)} y="185" textAnchor="middle">
            {t}
          </text>
        ))}
        <text x="295" y="209" textAnchor="middle">
          Cycle time (min)
        </text>
      </svg>
      <details>
        <summary className="muted text-sm">Unit counts by interval</summary>
        {bins.map((b) => (
          <p key={b.x0}>
            {b.x0}–{b.x1} min · {b.length} units
          </p>
        ))}
      </details>
    </section>
  )
}
