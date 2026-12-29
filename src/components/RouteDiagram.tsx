import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { plotRoutes, type Box, type Route } from '@/components/plotRoutes'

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
  /** Layout classes for the stations. */
  className: string
  children: ReactNode
}

export function RouteDiagram({ routes, className, children }: RouteDiagramProps) {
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
          {(['route', 'return'] as const).map((kind) => (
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
              <path
                d="M0,0 L11,5.5 L0,11 z"
                className={kind === 'return' ? 'fill-blue' : 'fill-gold'}
              />
            </marker>
          ))}
        </defs>
        {routes.map(({ from, to, kind = 'route' }, i) => (
          <path
            key={`${from}-${to}`}
            data-from={from}
            data-to={to}
            d={paths[i]}
            fill="none"
            markerEnd={`url(#${markerId}${kind})`}
            {...(kind === 'return'
              ? { className: 'stroke-blue', strokeWidth: '1.25' }
              : { className: 'stroke-gold', strokeWidth: '1.6', strokeDasharray: '2 7' })}
          />
        ))}
      </svg>
      {children}
    </div>
  )
}
