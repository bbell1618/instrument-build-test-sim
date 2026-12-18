// Draw the five workstations on a common isometric grid.
const steel = ['#eff6fb', '#bed0df', '#8198ae']
const graphite = ['#688399', '#354f67', '#22394d']
const teal = ['#5dd3c5', '#139889', '#09726c']
const amber = ['#ffda88', '#f7a928', '#cc7516']
type Box = [number, number, number, number, number, number, string[]?]
function block([x, y, z, w, d, h, p = steel]: Box, i: number) {
  const point = (u: number, v: number, t: number) =>
    `${80 + x + u - y - v},${55 + (x + u + y + v) * 0.44 - z - t}`
  return (
    <g key={i} stroke="#344c633f" strokeLinejoin="round" strokeWidth=".65">
      <polygon
        points={[point(0, 0, h), point(w, 0, h), point(w, d, h), point(0, d, h)].join(' ')}
        fill={p[0]}
      />
      <polygon
        points={[point(0, d, h), point(w, d, h), point(w, d, 0), point(0, d, 0)].join(' ')}
        fill={p[1]}
      />
      <polygon
        points={[point(w, d, h), point(w, 0, h), point(w, 0, 0), point(w, d, 0)].join(' ')}
        fill={p[2]}
      />
    </g>
  )
}
const bench: Box[] = [
  [2, 2, 0, 5, 5, 22, graphite],
  [52, 2, 0, 5, 5, 22, graphite],
  [2, 32, 0, 5, 5, 22, graphite],
  [52, 32, 0, 5, 5, 22, graphite],
  [0, 0, 22, 60, 40, 4],
]
const screen: Box[] = [
  [28, 4, 26, 17, 7, 2, graphite],
  [34, 6, 28, 4, 2, 6, graphite],
  [22, 5, 33, 28, 3, 18, graphite],
  [24, 8, 35, 24, 0.3, 14, teal],
  [26, 8.5, 43, 12, 0.3, 2],
  [26, 8.5, 39, 18, 0.3, 1],
]
const scenes: Box[][] = [
  [
    ...bench,
    [2, 2, 26, 45, 8, 5, graphite],
    [5, 4, 31, 10, 6, 6, teal],
    [18, 4, 31, 10, 6, 6],
    [31, 4, 31, 10, 6, 6, teal],
    [7, 15, 26, 34, 20, 2, teal],
    [10, 18, 28, 10, 9, 4, graphite],
    [24, 18, 28, 7, 5, 5],
    [33, 17, 28, 5, 15, 4, graphite],
    [46, 16, 26, 8, 16, 3, graphite],
    [49, 20, 29, 3, 6, 15, teal],
  ],
  [
    ...bench,
    [10, 6, 26, 38, 29, 21],
    [11, 35, 27, 36, 1, 4, graphite],
    [15, 35, 34, 19, 1, 10, graphite],
    [17, 36, 36, 15, 0.5, 6, teal],
    [39, 35, 39, 4, 1, 3, teal],
    [14, 10, 47, 31, 20, 3, graphite],
    [20, 14, 50, 14, 10, 5],
    [17, 19, 50, 2, 6, 2, teal],
  ],
  [
    ...bench,
    ...screen,
    [4, 7, 26, 14, 17, 14, graphite],
    [6, 24, 30, 10, 0.5, 7, amber],
    [7, 27, 26, 12, 8, 2],
    [23, 14, 26, 26, 18, 9],
    [25, 32, 28, 14, 1, 5, graphite],
    [42, 32, 29, 4, 1, 3, teal],
    [30, 16, 35, 10, 11, 4, graphite],
    [33, 19, 39, 4, 5, 7, amber],
  ],
  [
    [9, 5, 0, 39, 31, 56, graphite],
    [9, 5, 56, 39, 31, 3],
    [9, 36, 0, 3, 1, 56],
    [45, 36, 0, 3, 1, 56],
    ...[5, 17, 29, 41].flatMap((z): Box[] => [
      [13, 36, z, 31, 1, 9],
      [16, 37, z + 2, 20, 0.5, 5, graphite],
      [39, 37, z + 3, 3, 0.5, 3, teal],
    ]),
  ],
  [
    ...bench,
    ...screen,
    [6, 14, 26, 24, 20, 11],
    [9, 34, 28, 13, 1, 6, graphite],
    [24, 34, 30, 3, 1, 2, teal],
    [35, 18, 26, 18, 16, 1, graphite],
    [37, 20, 27, 14, 12, 1],
    [40, 21, 28, 8, 2, 1, teal],
  ],
]
export function Station({ index }: { index: number }) {
  return (
    <svg aria-hidden="true" className="station" viewBox="12 0 152 105">
      <path fill="#38567416" d="M38 73 82 54 145 82 101 102Z" />
      {scenes[index].map(block)}
    </svg>
  )
}
