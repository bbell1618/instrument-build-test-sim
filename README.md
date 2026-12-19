# LineLab · Instrument build & test simulator

[Open the live demo](https://bbell1618.github.io/instrument-build-test-sim/)

A Monte Carlo production-line simulator for comparing capacity and quality changes before committing equipment. All data and cost assumptions are synthetic.

**Try it.** Open **Compare scenarios**. Scenario B adds a second calibration station to A’s five-stage line. Compare throughput, average work in progress (WIP) and the busiest stage. Select **Edit A** or **Edit B**, then select a stage to change its cycle time, first-pass yield, parallel stations or retry limit. Run 1–10,000 units with a seed of your choice.

## How the simulation works

[simulation.ts](simulation.ts) schedules a finite batch through sub-assembly, final assembly, calibration, burn-in and final QC. The first unit arrives at time zero. Later arrivals have exponential gaps averaging 15 minutes.

At each stage, units enter in order of arrival and use the first free station. Every attempt takes a uniformly sampled 80–120% of its nominal minutes. A failed unit retries on that station with the same pass probability. Failure after the last allowed retry causes scrap. Buffers are unlimited, and stations have no downtime. Both scenarios share arrivals and repeatable per-unit, per-stage random streams.

| Output | Calculation |
| --- | --- |
| Throughput | Completed units divided by hours from first release to last completion or scrap |
| Average WIP | Sum of each unit’s time in the system, including scrapped units, divided by elapsed time |
| Bottleneck | Highest busy time divided by parallel stations and elapsed time |
| Rolled throughput yield | Product of configured first-pass probabilities across all five stages |
| Cycle time | Release to final QC for good units, including queues and retries. The histogram shows counts, median and 90th percentile |
| Cost of poor quality | $1.50 per minute of repeat work plus $450 per scrapped unit |

The finite run includes line fill and drain. Change the seed to see how much the estimate varies between batches.

## Run locally

Use Node.js 24 and npm from the repository root.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite, including `/instrument-build-test-sim/`. Run the following commands to test, type-check, build and preview the production bundle.

```sh
npm test
npm run build
npm run preview
```

This is a browser-only React and TypeScript app built with Vite. Tailwind CSS, Inter, Lucide icons and D3 scales and histogram bins are bundled locally. Vitest covers the core calculations. No backend, credentials or external runtime services are required.

## GitHub Pages

Select **GitHub Actions** as the Pages source in repository settings. The [workflow](.github/workflows/pages.yml) tests and builds pull requests. A push to `main` or a manual run on `main` publishes `dist/` at the repository subpath.
