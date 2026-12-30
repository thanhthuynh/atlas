import { useId, type CSSProperties, type ReactNode } from 'react'
import { useCourse } from '@/app/AtlasCourse'
import { ChipGroup } from '@/components/controls'
import { PlateSheet } from '@/components/PlateSheet'
import { RouteLink } from '@/components/RouteLink'
import { Swap } from '@/components/Swap'
import { COURSES } from '@/plates/courses'
import {
  CHART,
  COAST_POLYGONS,
  PORTS,
  STRIP_POLYGON,
  VOYAGE,
  legPath,
  type Port,
} from '@/plates/homeChart'
import { EXTENT, plateNumeral } from '@/plates/plates.config'

/**
 * Home: a chart of the whole atlas. Each volume is a stretch of coast and each
 * plate a port on it, joined in reading order by a dotted voyage. A reader can
 * pick a suggested route, which lights its legs and numbers its stops.
 *
 * The chart scales as one piece, with its names pinned in percentages so they
 * keep their size. Below the `chart` width it becomes three strips of coast,
 * side by side on a tablet and one after another on a phone.
 */

/** Where a port's name sits: inland, so no route ever runs through it. */
const INLAND = {
  west: '@chart:top-1/2 @chart:right-[34px] @chart:-translate-y-1/2 @chart:text-right',
  east: '@chart:top-1/2 @chart:left-[34px] @chart:-translate-y-1/2',
  north: '@chart:bottom-[33px] @chart:left-1/2 @chart:-translate-x-1/2 @chart:text-center',
} as const

interface Station {
  to: Port
  title: string
  inland: keyof typeof INLAND
}

interface Volume {
  name: string
  numeral: string
  /** Where the name stands on the wide chart. */
  nameAt: string
  stations: ReadonlyArray<Station>
}

const VOLUMES: ReadonlyArray<Volume> = [
  {
    name: 'Foundations',
    numeral: 'I',
    nameAt: '@chart:left-[22px]',
    stations: [
      { to: 'plate-i', title: 'Context Window', inland: 'west' },
      { to: 'plate-ii', title: 'System Prompt', inland: 'west' },
      { to: 'plate-iii', title: 'Retrieval · RAG', inland: 'west' },
      { to: 'plate-iv', title: 'The Pipeline', inland: 'west' },
    ],
  },
  {
    name: 'Agents',
    numeral: 'II',
    nameAt: '@chart:left-[50.4%] @chart:-translate-x-1/2 @chart:text-center',
    stations: [
      { to: 'plate-v', title: 'Agents', inland: 'east' },
      { to: 'plate-vi', title: 'Subagents', inland: 'north' },
      { to: 'plate-vii', title: 'Loops', inland: 'west' },
    ],
  },
  {
    name: 'Workflows',
    numeral: 'III',
    nameAt: '@chart:right-[22px] @chart:text-right',
    stations: [
      { to: 'plate-viii', title: 'Workflow Patterns', inland: 'east' },
      { to: 'plate-ix', title: 'Protocols', inland: 'east' },
      { to: 'plate-x', title: 'Skills and Plugins', inland: 'east' },
      { to: 'plate-xi', title: 'Orchestration', inland: 'east' },
      { to: 'plate-xii', title: 'Shipping a Change', inland: 'east' },
    ],
  },
]

/** How far offshore each waterline runs, and how strong it is. */
const WATERLINES = [
  [46, 0.1],
  [34, 0.16],
  [23, 0.24],
  [14, 0.34],
  [6, 0.5],
] as const

/**
 * Land, sea, and the waterlines between: the coast echoed offshore in fainter
 * and fainter lines, the way engravers marked water. Each is the coast drawn
 * twice, the second time in the color of the sea and a little thinner.
 */
function Coast({ lands }: { lands: ReadonlyArray<string> }) {
  const id = useId()
  const coast = `#${id}`
  return (
    <>
      <defs>
        <g id={id} strokeLinejoin="round">
          {lands.map((land) => (
            <polygon key={land} points={land} />
          ))}
        </g>
      </defs>
      {WATERLINES.map(([offshore, strength]) => (
        <g key={offshore} fill="none">
          <use
            href={coast}
            strokeWidth={2 * offshore + 1.8}
            className="stroke-blue"
            opacity={strength}
          />
          <use href={coast} strokeWidth={2 * offshore} className="stroke-page" />
        </g>
      ))}
      <use href={coast} strokeWidth="1.2" className="fill-card stroke-ink-dim" />
    </>
  )
}

/** A compass star with `points` rays, centered on 0,0. */
function star(points: number, outer: number, inner: number, turn = 0): string {
  return Array.from({ length: points * 2 }, (_, i) => {
    const reach = i % 2 === 0 ? outer : inner
    const angle = turn + (i * Math.PI) / points - Math.PI / 2
    return `${(Math.cos(angle) * reach).toFixed(1)},${(Math.sin(angle) * reach).toFixed(1)}`
  }).join(' ')
}

/** Rhumb lines run from the compass rose to every edge of the chart. */
const BEARINGS = Array.from({ length: 16 }, (_, i) => {
  const angle = (i * Math.PI) / 16
  const [x, y] = [Math.cos(angle) * CHART.width, Math.sin(angle) * CHART.width]
  return `${-x.toFixed(1)},${-y.toFixed(1)} ${x.toFixed(1)},${y.toFixed(1)}`
})

const ROSE = 'translate(452 462)'

/** The wide chart: sea, rhumb lines, land, the voyage, and the picked route over it. */
function Chart({ stops }: { stops: ReadonlyArray<Port> }) {
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${CHART.width} ${CHART.height}`}
      className="absolute inset-0 -z-10 hidden h-full w-full bg-page @chart:block"
    >
      <g transform={ROSE} className="stroke-ink-nav" strokeOpacity="0.12">
        {BEARINGS.map((line) => (
          <polygon key={line} points={line} />
        ))}
      </g>
      <Coast lands={COAST_POLYGONS} />
      <g transform={ROSE}>
        <circle r="30" className="fill-page stroke-ink-dim" />
        <polygon points={star(4, 24, 6, Math.PI / 4)} className="fill-ink-dim" opacity="0.7" />
        <polygon points={star(4, 38, 7)} className="fill-ink-nav" />
        <polygon points="0,-38 5,-5 0,0 -5,-5" className="fill-gold" />
      </g>
      <path
        d={VOYAGE}
        fill="none"
        strokeWidth="1.6"
        strokeDasharray="2 7"
        className="stroke-gold"
        opacity={stops.length > 0 ? 0.4 : 0.9}
      />
      {stops.slice(1).map((stop, i) => (
        <path
          key={`${i}-${stops[i]}-${stop}`}
          d={legPath(stops[i], stop)}
          pathLength={1}
          fill="none"
          strokeWidth="2.6"
          className="trail-leg stroke-gold"
          style={{ '--leg': i } as CSSProperties}
        />
      ))}
    </svg>
  )
}

/** One volume's coast in the narrow layouts. Each starts further along it, so no two look the same. */
function CoastStrip({ index }: { index: number }) {
  return (
    <svg aria-hidden="true" className="absolute inset-0 -z-20 h-full w-full bg-page @chart:hidden">
      <g transform={`translate(0 ${-250 * index})`}>
        <Coast lands={[STRIP_POLYGON]} />
      </g>
    </svg>
  )
}

/** A ring in a 26px box, so it centers on its coordinate. On the picked route it carries the stop's number. */
function PortMarker({ stop, passed }: { stop: number; passed: boolean }) {
  return (
    <span className="flex h-[26px] w-[26px] flex-none items-center justify-center">
      {stop > 0 ? (
        <span className="flex h-[24px] w-[24px] items-center justify-center rounded-full bg-gold font-mono text-label font-medium text-sheet">
          {stop}
        </span>
      ) : (
        <span
          className={`h-[14px] w-[14px] rounded-full border-2 bg-sheet ${passed ? 'border-ink-dim' : 'border-gold'}`}
        />
      )}
    </span>
  )
}

const percent = (part: number, whole: number) => `${((part / whole) * 100).toFixed(3)}%`

function StationLink({
  station: { to, title, inland },
  stops,
}: {
  station: Station
  stops: ReadonlyArray<Port>
}) {
  const stop = stops.indexOf(to) + 1
  const passed = stops.length > 0 && stop === 0
  const [x, y] = PORTS[to]
  return (
    <RouteLink
      to={to}
      className="flex items-center gap-[16px] py-[7px] whitespace-nowrap @2xl:gap-[12px] @chart:absolute @chart:h-[26px] @chart:w-[26px] @chart:-translate-1/2 @chart:py-0"
      // Ignored while the stations are a list.
      style={{ left: percent(x, CHART.width), top: percent(y, CHART.height) }}
    >
      <PortMarker stop={stop} passed={passed} />{' '}
      <span className={`@chart:absolute @chart:w-max ${INLAND[inland]}`}>
        <span
          className={`block font-mono text-label font-medium tracking-[.12em] ${passed ? 'text-ink-muted' : 'text-gold'}`}
        >
          PLATE {plateNumeral(to)}
        </span>{' '}
        <span
          className={`block font-display text-[20px] leading-[1.3] font-medium @2xl:text-[18px] @3xl:text-[20px] ${passed ? 'text-ink-muted' : 'text-ink-bright'}`}
        >
          {title}
        </span>
      </span>
    </RouteLink>
  )
}

/** What a mark on the chart stands for. */
function LegendEntry({ mark, children }: { mark: string; children: ReactNode }) {
  return (
    <span className="flex items-center gap-[8px]">
      <span aria-hidden="true" className={`border-gold ${mark}`} />
      {children}
    </span>
  )
}

/** The reader's first choice: the whole atlas in order. */
const WHOLE_ATLAS = {
  id: 'all',
  label: 'ALL PLATES',
  note: 'Every plate builds on the ones before it, so you can read straight down. Or pick a route: five plates that belong together.',
  stops: ['plate-i'],
} as const

const CHOICES = [WHOLE_ATLAS, ...COURSES]

export function HomePlate() {
  const { course, setCourse } = useCourse()
  const picked = course ? COURSES.indexOf(course) + 1 : 0
  const [start] = CHOICES[picked].stops
  const stops = course?.stops ?? []

  return (
    <PlateSheet label="Home" variant="hero">
      <div>
        <div className="mb-[14px] font-mono text-label font-medium tracking-[.05em] text-gold @2xl:tracking-[.24em]">
          CHART NO. 01 — THE TERRITORY · VOL. I–{EXTENT.volumes}
        </div>
        <div className="flex flex-col gap-[14px] @3xl:flex-row @3xl:items-end @3xl:justify-between">
          <h1 className="font-display text-[40px] leading-[1.05] font-semibold tracking-[-.015em] text-ink-display @2xl:text-[50px] @5xl:text-[60px]">
            An atlas of <span className="font-normal text-gold italic">language models</span>
          </h1>
          <div className="flex flex-wrap gap-x-[18px] font-mono text-label font-medium tracking-[.12em] whitespace-nowrap text-ink-muted @3xl:flex-col @3xl:items-end">
            <span>{EXTENT.plates}&nbsp;PLATES</span>
            <span>{EXTENT.volumes}&nbsp;VOLUMES</span>
            <span>SCALE&nbsp;1:24,000</span>
          </div>
        </div>
        <p className="mt-[14px] max-w-[700px] font-body text-base leading-[1.6] text-ink-body @5xl:text-[17px]">
          From the boundaries of a context window to agents that ship real work: the whole territory
          of a modern LLM, charted as one map.
        </p>
      </div>

      <div className="overflow-hidden rounded-[3px] border border-ink-nav/22">
        <div className="flex flex-col gap-[14px] border-b border-ink-nav/22 px-[18px] py-[16px] @2xl:px-[22px]">
          <ChipGroup
            label="SUGGESTED ROUTES"
            options={CHOICES.map(({ id, label }) => ({ value: id, label }))}
            value={course?.id ?? WHOLE_ATLAS.id}
            onChange={(id) => setCourse(COURSES.find((option) => option.id === id))}
            event="cta-plate-control"
          />
          <div className="flex flex-col gap-[12px] @2xl:flex-row @2xl:items-center @2xl:justify-between @2xl:gap-[32px]">
            <p className="max-w-[68ch] font-body text-note text-ink-body">
              <Swap items={CHOICES.map(({ note }) => note)} picked={picked} />
            </p>
            <RouteLink
              to={start}
              className="flex h-[40px] flex-none items-center justify-center rounded-[2px] border border-gold font-body text-note font-semibold text-gold @2xl:w-[170px]"
            >
              Start at Plate {plateNumeral(start)}
            </RouteLink>
          </div>
        </div>

        <div className="relative isolate bg-card @2xl:grid @2xl:grid-cols-[repeat(3,auto)] @chart:block @chart:aspect-[1088/540]">
          <Chart stops={stops} />
          {VOLUMES.map(({ name, numeral, nameAt, stations }, index) => (
            <div
              key={name}
              className="relative isolate border-ink-nav/22 px-[18px] pt-[18px] pb-[14px] not-first:border-t @2xl:pr-[8px] @2xl:pl-[14px] @3xl:pl-[18px] @2xl:not-first:border-t-0 @2xl:not-first:border-l @chart:contents"
            >
              <CoastStrip index={index} />
              <div
                className={`pb-[8px] pl-[42px] @2xl:pl-[38px] @chart:absolute @chart:top-[16px] @chart:p-0 ${nameAt}`}
              >
                <div className="font-display text-[24px] leading-[1.2] text-ink-soft italic">
                  {name}
                </div>
                <div className="font-mono text-label font-medium tracking-[.14em] text-ink-muted">
                  VOLUME&nbsp;{numeral}
                </div>
              </div>
              <div className="relative @chart:contents">
                <div
                  aria-hidden="true"
                  className="absolute inset-y-[28px] left-[12px] -z-10 border-l-2 border-dotted border-gold/80 @chart:hidden"
                />
                {stations.map((station) => (
                  <StationLink key={station.to} station={station} stops={stops} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-x-[20px] gap-y-[4px] font-mono text-label tracking-[.06em] text-ink-faint @3xl:justify-between">
        <LegendEntry mark="h-[10px] w-[10px] rounded-full border-2">PLATE</LegendEntry>
        <LegendEntry mark="w-[26px] border-t-2 border-dotted">THE ATLAS IN ORDER</LegendEntry>
        <LegendEntry mark="h-[14px] w-[14px] rounded-full bg-gold">STOP ON YOUR ROUTE</LegendEntry>
        <span>SOUNDINGS IN TOKENS</span>
      </div>
    </PlateSheet>
  )
}
