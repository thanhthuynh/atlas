/**
 * Route geometry for `<RouteDiagram>`: turns station boxes and a list of
 * from → to routes into SVG path data. Pure, so every rule is unit-tested.
 */

export interface Box {
  left: number
  top: number
  right: number
  bottom: number
}

/** From one station to the next. */
export interface Leg {
  from: string
  to: string
}

export interface Route extends Leg {
  /**
   * `return` draws a solid blue line home, `idle` a faint one that nobody takes
   * this time; the default is a dashed gold route.
   */
  kind?: 'return' | 'idle'
  /**
   * When the light of a lap runs along it, counted in legs. Left out, that is its
   * place in the list. Routes that share a beat light together, and a route with
   * several beats lights each time.
   */
  beats?: ReadonlyArray<number>
}

/** Half the space between the two lanes when a pair of stations trade routes. */
const LANE = 8
/** Corner radius where a detour or a loop turns. */
const TURN = 12
/** How far a loop stands off the stations it passes; leave it this much room. */
export const LOOP = 22

const midX = (b: Box) => (b.left + b.right) / 2
const midY = (b: Box) => (b.top + b.bottom) / 2
const width = (b: Box) => b.right - b.left

/** Stations are one above the other when the wider gap between them is vertical. */
function isStacked(a: Box, b: Box): boolean {
  const gapX = Math.max(b.left - a.right, a.left - b.right)
  const gapY = Math.max(b.top - a.bottom, a.top - b.bottom)
  return gapY >= gapX
}

/** Stations a straight route from `a` to `b` would run behind. */
function inTheWay(a: Box, b: Box, boxes: Iterable<Box>): Box[] {
  const stacked = isStacked(a, b)
  const [first, last] = (stacked ? a.top < b.top : a.left < b.left) ? [a, b] : [b, a]
  const [mid, near, far, start, end] = stacked
    ? ([midX, 'top', 'bottom', 'left', 'right'] as const)
    : ([midY, 'left', 'right', 'top', 'bottom'] as const)
  return Array.from(boxes).filter(
    (box) =>
      box[near] >= first[far] &&
      box[far] <= last[near] &&
      box[start] < Math.max(mid(a), mid(b)) &&
      box[end] > Math.min(mid(a), mid(b)),
  )
}

/**
 * Where a route meets each of two facing sides: at their middles, unless one
 * side is long enough to look straight across at the other's middle.
 */
function facing(
  a: readonly [start: number, end: number],
  b: readonly [start: number, end: number],
): [number, number] {
  const mid = ([start, end]: readonly [number, number]) => (start + end) / 2
  const spans = ([start, end]: readonly [number, number], at: number) =>
    at >= start + TURN && at <= end - TURN
  if (spans(a, mid(b))) return [mid(b), mid(b)]
  if (spans(b, mid(a))) return [mid(a), mid(a)]
  return [mid(a), mid(b)]
}

/** Edge-to-edge curve between two stations; `lane` shifts it off the center line. */
function direct(a: Box, b: Box, lane: number): string {
  if (isStacked(a, b)) {
    const down = midY(b) > midY(a)
    const [x1, x2] = facing([a.left, a.right], [b.left, b.right]).map(
      (x) => x + (down ? -lane : lane),
    )
    const [y1, y2] = down ? [a.bottom, b.top] : [a.top, b.bottom]
    const bend = (y1 + y2) / 2
    return `M${x1},${y1} C${x1},${bend} ${x2},${bend} ${x2},${y2}`
  }
  const rightward = midX(b) > midX(a)
  const [y1, y2] = facing([a.top, a.bottom], [b.top, b.bottom]).map(
    (y) => y + (rightward ? -lane : lane),
  )
  const [x1, x2] = rightward ? [a.right, b.left] : [a.left, b.right]
  const bend = (x1 + x2) / 2
  return `M${x1},${y1} C${bend},${y1} ${bend},${y2} ${x2},${y2}`
}

/**
 * Round the outside of a stack. The wider station is the hub; routes leave it
 * down the left margin and come home up the right, turning in at each station.
 */
function detour(a: Box, b: Box): string {
  const outbound = width(a) >= width(b)
  const [hub, stop] = outbound ? [a, b] : [b, a]
  const x = outbound ? (hub.left + stop.left) / 2 : (hub.right + stop.right) / 2
  const side = outbound ? stop.left : stop.right
  const inward = outbound ? TURN : -TURN
  const y = midY(stop)
  const below = y > midY(hub)
  const hubY = below ? hub.bottom : hub.top
  const turnY = below ? y - TURN : y + TURN
  return outbound
    ? `M${x},${hubY} V${turnY} Q${x},${y} ${x + inward},${y} H${side}`
    : `M${side},${y} H${x + inward} Q${x},${y} ${x},${turnY} V${hubY}`
}

/**
 * Round the outside of a run of stations, to repeat a stretch: over the top of
 * a row, or up the left side of a stack.
 */
function loop(a: Box, b: Box, passed: ReadonlyArray<Box>): string {
  const run = [a, b, ...passed]
  if (isStacked(a, b)) {
    const x = Math.min(...run.map((box) => box.left)) - LOOP
    const [y1, y2] = [midY(a), midY(b)]
    const turn = y2 > y1 ? TURN : -TURN
    return `M${a.left},${y1} H${x + TURN} Q${x},${y1} ${x},${y1 + turn} V${y2 - turn} Q${x},${y2} ${x + TURN},${y2} H${b.left}`
  }
  const y = Math.min(...run.map((box) => box.top)) - LOOP
  const [x1, x2] = [midX(a), midX(b)]
  const turn = x2 > x1 ? TURN : -TURN
  return `M${x1},${a.top} V${y + TURN} Q${x1},${y} ${x1 + turn},${y} H${x2 - turn} Q${x2},${y} ${x2},${y + TURN} V${b.top}`
}

/** One path per route, in order. Routes to unknown stations come back empty. */
export function plotRoutes(
  boxes: ReadonlyMap<string, Box>,
  routes: ReadonlyArray<Route>,
): ReadonlyArray<string> {
  const passedBy = (a: Box, b: Box) => inTheWay(a, b, boxes.values())

  // If any of a hub's routes must go round, they all do: a stack of parallel
  // stations would otherwise read as a chain.
  const goRound = new Set<string>()
  for (const { from, to } of routes) {
    const a = boxes.get(from)
    const b = boxes.get(to)
    if (!a || !b || !isStacked(a, b)) continue
    const hasMargins = Math.abs(width(a) - width(b)) >= 2 * TURN
    if (hasMargins && passedBy(a, b).length > 0) goRound.add(from).add(to)
  }

  return routes.map(({ from, to }) => {
    const a = boxes.get(from)
    const b = boxes.get(to)
    if (!a || !b) return ''
    if (isStacked(a, b) && (goRound.has(from) || goRound.has(to))) return detour(a, b)
    const passed = passedBy(a, b)
    if (passed.length > 0) return loop(a, b, passed)
    const twoWay = routes.some((route) => route.from === to && route.to === from)
    return direct(a, b, twoWay ? LANE : 0)
  })
}
