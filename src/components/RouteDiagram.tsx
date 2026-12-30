import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { plotRoutes, type Box, type Leg, type Route } from '@/components/plotRoutes'

/**
 * A chart of stations joined by routes. The caller lays the stations out with
 * ordinary CSS and marks each with `data-station="id"`; this measures where
 * they landed and draws the routes between them, again whenever anything
 * resizes. So a diagram can restack from desktop to phone, and its text can
 * wrap, without a second set of coordinates.
 *
 * Routes run behind the stations: give stations an opaque fill (`bg-card`).
 */
interface RouteDiagramProps {
  /** Keep this array's identity stable; a new one replots. */
  routes: ReadonlyArray<Route>
  /** The legs a reader has just stepped along: they light up one after another. */
  trail?: ReadonlyArray<Leg>
  /** Laps a reader has set off so far: each new one sends a light once round the routes, beat by beat. */
  lap?: number
  /** Layout classes for the stations. */
  className: string
  children: ReactNode
}

/** How each kind of route is drawn, line and arrowhead. */
const KINDS = {
  route: {
    line: { className: 'stroke-gold', strokeWidth: '1.6', strokeDasharray: '2 7' },
    head: 'fill-gold',
  },
  return: { line: { className: 'stroke-blue', strokeWidth: '1.25' }, head: 'fill-blue' },
  idle: {
    line: { className: 'stroke-ink-dim', strokeWidth: '1.25', strokeDasharray: '2 7' },
    head: 'fill-ink-dim',
  },
}

/** How a station looks, and how it looks while the reader's step is there. Opaque both ways: the tint lies over the card color. */
export const stationLook = (lit: boolean) =>
  lit
    ? 'border-gold bg-card bg-linear-to-b from-gold/14 to-gold/14 outline outline-gold'
    : 'border-gold/35 bg-card'

/** The beats of a lap at which a route lights up. */
function beatsOf({ kind, beats }: Route, index: number): ReadonlyArray<number> {
  return beats ?? (kind === 'idle' ? [] : [index])
}

export function RouteDiagram({
  routes,
  trail = [],
  lap = 0,
  className,
  children,
}: RouteDiagramProps) {
  const frameRef = useRef<HTMLDivElement>(null)
  const [paths, setPaths] = useState<ReadonlyArray<string>>([])
  const markerId = useId()

  useLayoutEffect(() => {
    const frame = frameRef.current
    if (!frame) return undefined
    const stations = Array.from(frame.querySelectorAll<HTMLElement>('[data-station]'))

    const plot = () => {
      const origin = frame.getBoundingClientRect()
      const boxes = new Map<string, Box>()
      for (const station of stations) {
        const rect = station.getBoundingClientRect()
        boxes.set(station.dataset.station ?? '', {
          left: rect.left - origin.left,
          top: rect.top - origin.top,
          right: rect.right - origin.left,
          bottom: rect.bottom - origin.top,
        })
      }
      setPaths(plotRoutes(boxes, routes))
    }

    plot()
    const observer = new ResizeObserver(plot)
    observer.observe(frame)
    stations.forEach((station) => observer.observe(station))
    return () => observer.disconnect()
  }, [routes])

  return (
    <div ref={frameRef} className={`relative isolate ${className}`}>
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 h-full w-full overflow-visible"
      >
        <defs>
          {Object.entries(KINDS).map(([kind, { head }]) => (
            <marker
              key={kind}
              id={`${markerId}${kind}`}
              markerUnits="userSpaceOnUse"
              markerWidth="11"
              markerHeight="11"
              refX="10"
              refY="5.5"
              orient="auto"
            >
              <path d="M0,0 L11,5.5 L0,11 z" className={head} />
            </marker>
          ))}
        </defs>
        {routes.map(({ from, to, kind }, i) => (
          <path
            key={`${from}-${to}`}
            data-from={from}
            data-to={to}
            d={paths[i]}
            fill="none"
            markerEnd={`url(#${markerId}${kind ?? 'route'})`}
            {...KINDS[kind ?? 'route'].line}
          />
        ))}
        {trail.map(({ from, to }, i) => (
          <path
            // A leg in a new place on the trail is a new leg, and draws itself again.
            key={`${i}-${from}-${to}`}
            d={paths[routes.findIndex((route) => route.from === from && route.to === to)]}
            pathLength={1}
            fill="none"
            strokeWidth="2.6"
            className="trail-leg stroke-gold"
            style={{ '--leg': i } as CSSProperties}
          />
        ))}
        {lap > 0 && (
          <g key={lap} fill="none" strokeWidth="2.6" className="lap stroke-gold">
            {routes.flatMap((route, i) =>
              beatsOf(route, i).map((beat) => (
                <path
                  key={`${i}-${beat}`}
                  d={paths[i]}
                  pathLength={1}
                  style={{ '--leg': beat } as CSSProperties}
                />
              )),
            )}
          </g>
        )}
      </svg>
      {children}
    </div>
  )
}
