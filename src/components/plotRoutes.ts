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

export interface Route {
  from: string
  to: string
  /** `return` draws a solid blue line home; the default is a dashed gold route. */
  kind?: 'return'
}

/** Half the space between the two lanes when a pair of stations trade routes. */
const LANE = 8
/** Corner radius where a detour turns in to its station. */
const TURN = 12

const midX = (b: Box) => (b.left + b.right) / 2
const midY = (b: Box) => (b.top + b.bottom) / 2
const width = (b: Box) => b.right - b.left

/** Stations are one above the other when the wider gap between them is vertical. */
function isStacked(a: Box, b: Box): boolean {
  const gapX = Math.max(b.left - a.right, a.left - b.right)
  const gapY = Math.max(b.top - a.bottom, a.top - b.bottom)
  return gapY >= gapX
}

/** Would a straight vertical route from `a` to `b` run behind another station? */
function isBlocked(a: Box, b: Box, others: Iterable<Box>): boolean {
  const [upper, lower] = a.top < b.top ? [a, b] : [b, a]
  const left = Math.min(midX(a), midX(b))
  const right = Math.max(midX(a), midX(b))
  for (const other of others) {
    if (other === a || other === b) continue
    const between = other.top >= upper.bottom && other.bottom <= lower.top
    if (between && other.left < right && other.right > left) return true
  }
  return false
}

/** Edge-to-edge curve between two stations; `lane` shifts it off the center line. */
function direct(a: Box, b: Box, lane: number): string {
  if (isStacked(a, b)) {
    const down = midY(b) > midY(a)
    const [x1, x2] = [midX(a) + (down ? -lane : lane), midX(b) + (down ? -lane : lane)]
    const [y1, y2] = down ? [a.bottom, b.top] : [a.top, b.bottom]
    const bend = (y1 + y2) / 2
    return `M${x1},${y1} C${x1},${bend} ${x2},${bend} ${x2},${y2}`
  }
  const rightward = midX(b) > midX(a)
  const [y1, y2] = [midY(a) + (rightward ? -lane : lane), midY(b) + (rightward ? -lane : lane)]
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

/** One path per route, in order. Routes to unknown stations come back empty. */
export function plotRoutes(
  boxes: ReadonlyMap<string, Box>,
  routes: ReadonlyArray<Route>,
): ReadonlyArray<string> {
  // If any of a station's routes must go round, they all do: a stack of
  // parallel stations would otherwise read as a chain.
  const goRound = new Set<string>()
  for (const { from, to } of routes) {
    const a = boxes.get(from)
    const b = boxes.get(to)
    if (a && b && isStacked(a, b) && isBlocked(a, b, boxes.values())) goRound.add(from).add(to)
  }

  return routes.map(({ from, to }) => {
    const a = boxes.get(from)
    const b = boxes.get(to)
    if (!a || !b) return ''
    if (isStacked(a, b) && (goRound.has(from) || goRound.has(to))) return detour(a, b)
    const twoWay = routes.some((route) => route.from === to && route.to === from)
    return direct(a, b, twoWay ? LANE : 0)
  })
}
