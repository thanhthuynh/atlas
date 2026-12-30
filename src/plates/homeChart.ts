import type { SectionId } from '@/plates/plates.config'

/**
 * The geometry of the home chart: three stretches of coast, one for each volume,
 * a port on them for every plate, and the legs that ships sail between ports.
 * Pure, so what keeps the chart readable is unit-tested: every leg stays off the
 * land, where the names are, and clear of the ports it passes.
 */
export type Point = readonly [x: number, y: number]

export const CHART = { width: 1088, height: 540 } as const

/** In the order the atlas prints them. */
export const PORTS = {
  'plate-i': [270, 122],
  'plate-ii': [220, 224],
  'plate-iii': [256, 326],
  'plate-iv': [322, 440],
  'plate-v': [424, 172],
  'plate-vi': [548, 366],
  'plate-vii': [672, 172],
  'plate-viii': [790, 104],
  'plate-ix': [804, 195],
  'plate-x': [836, 286],
  'plate-xi': [846, 377],
  'plate-xii': [790, 464],
} as const satisfies Partial<Record<SectionId, Point>>

export type Port = keyof typeof PORTS

/**
 * Each land as a few points in order round it. The ports are among them, so they
 * always sit on the shore. Move one, and its coast moves too.
 */
const LANDS: ReadonlyArray<ReadonlyArray<Point>> = [
  [
    [-900, -60],
    [312, -60],
    [290, 36],
    PORTS['plate-i'],
    [238, 164],
    PORTS['plate-ii'],
    [226, 276],
    PORTS['plate-iii'],
    [290, 388],
    PORTS['plate-iv'],
    [292, 492],
    [250, 600],
    [-900, 600],
  ],
  [
    [376, -60],
    [398, 70],
    PORTS['plate-v'],
    [444, 246],
    [462, 326],
    [496, 358],
    PORTS['plate-vi'],
    [600, 358],
    [634, 326],
    [652, 246],
    PORTS['plate-vii'],
    [698, 70],
    [720, -60],
  ],
  [
    [1990, -60],
    [800, -60],
    [806, 40],
    PORTS['plate-viii'],
    [816, 146],
    PORTS['plate-ix'],
    [838, 238],
    PORTS['plate-x'],
    [862, 332],
    PORTS['plate-xi'],
    [812, 420],
    PORTS['plate-xii'],
    [826, 520],
    [850, 600],
    [1990, 600],
  ],
]

/**
 * A straight run of coast for the narrow layouts, where a volume's ports stand in
 * a list 31px in. The land is on its right, and runs past any screen.
 */
const STRIP: ReadonlyArray<Point> = [
  ...Array.from({ length: 30 }, (_, i): Point => [31 + 5 * Math.sin(2.4 * i), 45 * i - 60]),
  [1990, 1245],
  [1990, -60],
]

/** A small seeded random number generator (mulberry32): the coast is the same on every visit. */
function seeded(seed: number): () => number {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32
  }
}

/** How far a stretch of coast can bend from straight, as a share of its length. */
const BEND = 0.16
/** A stretch this short is left straight. */
const SHORTEST = 7

/** Roughens a land into a coastline: bends the middle of each side, then of each half, and so on. */
function surveyed(land: ReadonlyArray<Point>, seed: number): ReadonlyArray<Point> {
  const random = seeded(seed)
  const shore = (a: Point, b: Point): Point[] => {
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]]
    if (Math.hypot(dx, dy) < SHORTEST) return [a]
    const bend = (random() * 2 - 1) * BEND
    const middle: Point = [(a[0] + b[0]) / 2 - dy * bend, (a[1] + b[1]) / 2 + dx * bend]
    return [...shore(a, middle), ...shore(middle, b)]
  }
  // Sides that run far off the chart are never seen.
  const seen = ([x]: Point) => x > -100 && x < CHART.width + 100
  return land.flatMap((point, i) => {
    const next = land[(i + 1) % land.length]
    return seen(point) && seen(next) ? shore(point, next) : [point]
  })
}

const toPolygon = (points: ReadonlyArray<Point>) =>
  points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')

export const COASTS = LANDS.map((land, i) => surveyed(land, [3, 8, 21][i]))
export const COAST_POLYGONS = COASTS.map(toPolygon)
export const STRIP_POLYGON = toPolygon(surveyed(STRIP, 5))

/**
 * Where a leg swings out to round a headland, or a port it doesn't call at: one
 * or two control points for its curve. The rest run straight.
 */
const SWINGS: Readonly<Record<string, ReadonlyArray<Point>>> = {
  'plate-i plate-ii': [[266, 186]],
  'plate-i plate-iii': [[264, 224]],
  'plate-ii plate-vi': [[372, 400]],
  'plate-iii plate-iv': [[306, 370]],
  'plate-iv plate-v': [[340, 290]],
  'plate-v plate-vi': [
    [404, 330],
    [450, 400],
  ],
  'plate-v plate-vii': [
    [396, 480],
    [700, 480],
  ],
  'plate-v plate-xii': [
    [400, 430],
    [560, 460],
  ],
  'plate-vi plate-vii': [
    [646, 400],
    [692, 330],
  ],
  'plate-vi plate-x': [[684, 404]],
  'plate-vii plate-viii': [[730, 120]],
  'plate-viii plate-ix': [[780, 156]],
  'plate-ix plate-xi': [[766, 292]],
  'plate-x plate-xii': [[786, 384]],
  'plate-xi plate-xii': [[784, 398]],
}

/** A leg from port to port: its start, any control points, and its end, as in a Bézier curve. */
export function legBetween(from: Port, to: Port): ReadonlyArray<Point> {
  return [PORTS[from], ...(SWINGS[`${from} ${to}`] ?? []), PORTS[to]]
}

/** A leg as SVG path data, picking up where the last one ended. */
function sail(from: Port, to: Port): string {
  const [, ...points] = legBetween(from, to)
  return `${['L', 'Q', 'C'][points.length - 1]}${points.join(' ')}`
}

/** One leg as a path of its own. */
export function legPath(from: Port, to: Port): string {
  return `M${PORTS[from].join()}${sail(from, to)}`
}

/** The whole atlas in one voyage, from the first plate to the last. */
const ALL_PORTS = Object.keys(PORTS) as Port[]
export const VOYAGE = `M${PORTS['plate-i'].join()}${ALL_PORTS.slice(1)
  .map((port, i) => sail(ALL_PORTS[i], port))
  .join('')}`
