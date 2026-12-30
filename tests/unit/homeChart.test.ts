import { describe, expect, it } from 'vitest'
import { COURSES } from '@/plates/courses'
import {
  CHART,
  COASTS,
  PORTS,
  VOYAGE,
  legBetween,
  legPath,
  type Point,
  type Port,
} from '@/plates/homeChart'
import { SECTION_IDS } from '@/plates/plates.config'

const ALL_PORTS = Object.keys(PORTS) as Port[]
/** Radius of a port's ring on the chart, with a little water round it. */
const BERTH = 18

const distance = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1])

/** A point along a leg, by repeated halfway marks (de Casteljau), so it works for any curve. */
function along(points: ReadonlyArray<Point>, t: number): Point {
  if (points.length === 1) return points[0]
  return along(
    points.slice(1).map((next, i): Point => {
      const [x, y] = points[i]
      return [x + (next[0] - x) * t, y + (next[1] - y) * t]
    }),
    t,
  )
}

/** Ray casting: a point is inside when a line drawn from it crosses the outline an odd number of times. */
function isInside([x, y]: Point, outline: ReadonlyArray<Point>): boolean {
  return outline.reduce((inside, [ax, ay], i) => {
    const [bx, by] = outline[(i + 1) % outline.length]
    const crosses = ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax
    return crosses ? !inside : inside
  }, false)
}

/** Every leg the chart can draw, once: the voyage through all the ports, and the three routes. */
const LEGS = [ALL_PORTS, ...COURSES.map(({ stops }) => stops)]
  .flatMap((stops) => stops.slice(1).map((to, i): [Port, Port] => [stops[i], to]))
  .filter(([from, to], i, all) => all.findIndex((leg) => leg[0] === from && leg[1] === to) === i)

describe('home chart', () => {
  it('has a port for every numbered plate, in order', () => {
    expect(ALL_PORTS).toEqual(
      SECTION_IDS.filter((id) => id.startsWith('plate-') && id !== 'plate-iv-detail'),
    )
  })

  it('puts every port on a shore, inside the chart', () => {
    for (const port of ALL_PORTS) {
      const [x, y] = PORTS[port]
      expect(COASTS.flat().some((point) => distance(point, [x, y]) < 0.1)).toBe(true)
      expect(x > 0 && x < CHART.width && y > 0 && y < CHART.height).toBe(true)
    }
  })

  it.each(LEGS)('sails from %s to %s without touching land', (from, to) => {
    const leg = legBetween(from, to)
    const aground = Array.from({ length: 101 }, (_, i) => along(leg, i / 100)).filter(
      (point) =>
        // In harbor the shore is all round.
        distance(point, PORTS[from]) > BERTH &&
        distance(point, PORTS[to]) > BERTH &&
        COASTS.some((coast) => isInside(point, coast)),
    )
    expect(aground).toEqual([])
  })

  it.each(LEGS)('keeps clear of the ports it passes from %s to %s', (from, to) => {
    const leg = legBetween(from, to)
    for (const port of ALL_PORTS.filter((other) => other !== from && other !== to)) {
      const nearest = Math.min(
        ...Array.from({ length: 101 }, (_, i) => distance(along(leg, i / 100), PORTS[port])),
      )
      expect(nearest, port).toBeGreaterThan(BERTH)
    }
  })

  it('writes legs as SVG paths, and the voyage as one path through all of them', () => {
    expect(legPath('plate-ii', 'plate-iii')).toBe('M220,224L256,326')
    expect(legPath('plate-i', 'plate-iii')).toBe('M270,122Q264,224 256,326')
    expect(legPath('plate-v', 'plate-vii')).toBe('M424,172C396,480 700,480 672,172')
    expect(VOYAGE.match(/[LQC]/g)).toHaveLength(ALL_PORTS.length - 1)
    expect(VOYAGE.endsWith(PORTS['plate-xii'].join())).toBe(true)
  })
})

describe('suggested routes', () => {
  it('each call at five plates, in the order the atlas prints them', () => {
    for (const { stops } of COURSES) {
      expect(stops).toHaveLength(5)
      expect(stops).toEqual(ALL_PORTS.filter((port) => stops.includes(port)))
    }
  })

  it('call at every plate between them', () => {
    const called = new Set(COURSES.flatMap(({ stops }) => stops))
    expect(ALL_PORTS.filter((port) => !called.has(port))).toEqual([])
  })
})
