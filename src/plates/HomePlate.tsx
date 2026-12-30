import { Fragment } from 'react'
import { PlateSheet } from '@/components/PlateSheet'
import { RouteLink } from '@/components/RouteLink'
import { EXTENT, type SectionId } from '@/plates/plates.config'

/**
 * Home hero — "An atlas of language models" over the clickable route map. The
 * map's coordinates (station %-positions, SVG polyline points) are constants
 * transcribed from the design reference (the design handoff (kept in
 * maintainer notes), `#home`). On a phone the map unrolls into one coastal
 * route down the page.
 */

/** Where a station's label hangs off its marker, clear of the route lines. */
const LABEL_AT = {
  'right-above': '@2xl:bottom-[8px] @2xl:left-[34px]',
  'right-below': '@2xl:top-[8px] @2xl:left-[34px]',
  right: '@2xl:top-1/2 @2xl:left-[34px] @2xl:-translate-y-1/2',
  left: '@2xl:top-1/2 @2xl:right-[34px] @2xl:-translate-y-1/2 @2xl:text-right',
  below: '@2xl:top-[32px] @2xl:left-1/2 @2xl:-translate-x-1/2 @2xl:text-center',
} as const

interface Station {
  to: SectionId
  plate: string
  title: string
  /** The Pipeline and Agents titles render gold in the reference. */
  goldTitle?: boolean
}

interface MapStation extends Station {
  /** ring = plate station · gateway = rotated square (Plate IV) · bullseye = three rings (Plate V) */
  marker: 'ring' | 'gateway' | 'bullseye'
  left: string
  top: string
  labelAt: keyof typeof LABEL_AT
}

interface MapVolume {
  name: string
  volume: string
  /** Caption position on the wide map. */
  captionAt: string
  stations: ReadonlyArray<MapStation>
}

const MAP_VOLUMES: ReadonlyArray<MapVolume> = [
  {
    name: 'FOUNDATIONS',
    volume: 'VOLUME\u00A0I',
    captionAt: '@2xl:left-[22px]',
    stations: [
      {
        to: 'plate-i',
        plate: 'PLATE I',
        title: 'Context Window',
        marker: 'ring',
        left: '10.110%',
        top: '23.333%',
        labelAt: 'right-above',
      },
      {
        to: 'plate-ii',
        plate: 'PLATE II',
        title: 'System Prompt',
        marker: 'ring',
        left: '10.110%',
        top: '83.333%',
        labelAt: 'right-below',
      },
      {
        to: 'plate-iii',
        plate: 'PLATE III',
        title: 'Retrieval · RAG',
        marker: 'ring',
        left: '27.574%',
        top: '53.333%',
        labelAt: 'left',
      },
      {
        to: 'plate-iv',
        plate: 'PLATE IV',
        title: 'The Pipeline',
        goldTitle: true,
        marker: 'gateway',
        left: '45.496%',
        top: '53.333%',
        labelAt: 'below',
      },
    ],
  },
  {
    name: 'AGENTS',
    volume: 'VOLUME\u00A0II',
    captionAt: '@2xl:left-[58%]',
    stations: [
      {
        to: 'plate-v',
        plate: 'PLATE V',
        title: 'Agents',
        goldTitle: true,
        marker: 'bullseye',
        left: '68.474%',
        top: '27.500%',
        labelAt: 'right-above',
      },
      {
        to: 'plate-vi',
        plate: 'PLATE VI',
        title: 'Subagents',
        marker: 'ring',
        left: '90.993%',
        top: '47.500%',
        labelAt: 'below',
      },
      {
        to: 'plate-vii',
        plate: 'PLATE VII',
        title: 'Loops',
        marker: 'ring',
        left: '76.746%',
        top: '83.333%',
        labelAt: 'right',
      },
    ],
  },
]

/**
 * Volume III sits on a band under the map: its stations are laid out by CSS, so
 * plates can join as they are drawn.
 */
const WORKFLOWS: ReadonlyArray<Station> = [
  { to: 'plate-viii', plate: 'PLATE VIII', title: 'Workflow Patterns' },
  { to: 'plate-ix', plate: 'PLATE IX', title: 'Protocols' },
  { to: 'plate-x', plate: 'PLATE X', title: 'Skills and Plugins' },
  { to: 'plate-xi', plate: 'PLATE XI', title: 'Orchestration' },
  { to: 'plate-xii', plate: 'PLATE XII', title: 'Shipping a Change' },
]

const STATION_LINK = 'flex items-center gap-[16px] py-[7px]'

/** Station marker glyph in a 26px box, so every kind centers on its coordinate. */
function StationMarker({ kind }: { kind: MapStation['marker'] }) {
  const bullseye = kind === 'bullseye'
  return (
    <span
      aria-hidden="true"
      className="flex h-[26px] w-[26px] flex-none items-center justify-center"
    >
      {kind === 'gateway' ? (
        <span className="h-[16px] w-[16px] rotate-45 border-2 border-gold bg-sheet" />
      ) : (
        <span
          className={`flex items-center justify-center rounded-full border ${
            bullseye ? 'h-[26px] w-[26px] border-gold/40' : 'h-[24px] w-[24px] border-gold/32'
          }`}
        >
          <span
            className={`flex items-center justify-center rounded-full border-2 border-gold bg-sheet ${
              bullseye ? 'h-[14px] w-[14px]' : 'h-[12px] w-[12px]'
            }`}
          >
            {bullseye && <span className="h-[5px] w-[5px] rounded-full bg-gold" />}
          </span>
        </span>
      )}
    </span>
  )
}

function StationLabel({ station, className = '' }: { station: Station; className?: string }) {
  return (
    <span className={className}>
      <span className="block font-mono text-label font-medium tracking-[.12em] text-gold">
        {station.plate}
      </span>{' '}
      <span
        className={`block font-display text-[20px] leading-[1.3] font-medium @2xl:text-[18px] @3xl:text-[20px] ${
          station.goldTitle ? 'text-gold' : 'text-ink-bright'
        }`}
      >
        {station.title}
      </span>
    </span>
  )
}

interface VolumeCaptionProps {
  name: string
  volume: string
  className: string
}

function VolumeCaption({ name, volume, className }: VolumeCaptionProps) {
  return (
    <div
      className={`flex gap-[14px] pb-[6px] pl-[42px] font-mono text-label font-medium ${className}`}
    >
      <span className="tracking-[.14em] text-gold">{name}</span>
      <span className="tracking-[.1em] text-ink-muted">{volume}</span>
    </div>
  )
}

/** The SVG route network: 1088×600 canvas, dashed gold passages + meridian. */
function RouteNetwork() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1088 600"
      className="absolute inset-0 -z-10 hidden h-full w-full @2xl:block"
    >
      <line
        x1="600"
        y1="44"
        x2="600"
        y2="560"
        stroke="#5d738f"
        strokeWidth="1"
        strokeDasharray="1 9"
        opacity="0.45"
      />
      <polyline
        points="110,140 495,320"
        fill="none"
        stroke="#d8a657"
        strokeWidth="1.4"
        strokeDasharray="2 8"
        opacity="0.55"
      />
      <polyline
        points="110,500 495,320"
        fill="none"
        stroke="#d8a657"
        strokeWidth="1.4"
        strokeDasharray="2 8"
        opacity="0.55"
      />
      <polyline
        points="300,320 495,320"
        fill="none"
        stroke="#d8a657"
        strokeWidth="1.4"
        strokeDasharray="2 8"
        opacity="0.55"
      />
      <polyline
        points="495,320 745,165"
        fill="none"
        stroke="#d8a657"
        strokeWidth="1.8"
        strokeDasharray="1 6"
        opacity="0.95"
      />
      <polyline
        points="745,165 990,285"
        fill="none"
        stroke="#d8a657"
        strokeWidth="1.4"
        strokeDasharray="2 8"
        opacity="0.55"
      />
      <polyline
        points="745,165 835,500"
        fill="none"
        stroke="#d8a657"
        strokeWidth="1.4"
        strokeDasharray="2 8"
        opacity="0.55"
      />
    </svg>
  )
}

export function HomePlate() {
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
          From the boundaries of a context window to the autonomous loops of an agent — the whole
          territory of a modern LLM, charted as one map.
        </p>
      </div>

      <div className="relative isolate rounded-[3px] border border-ink-nav/22 bg-linear-to-b from-panel/50 to-sheet/15 px-[18px] py-[20px] @2xl:p-0">
        <div
          aria-hidden="true"
          className="absolute top-[70px] bottom-[52px] left-[30px] -z-10 border-l border-dashed border-gold/55 @2xl:hidden"
        />
        <div className="@2xl:relative @2xl:aspect-[1088/600]">
          <RouteNetwork />
          <div
            aria-hidden="true"
            className="absolute top-[14px] right-[16px] hidden font-mono text-label text-ink-faint @2xl:block"
          >
            N↑
          </div>
          {MAP_VOLUMES.map(({ name, volume, captionAt, stations }, index) => (
            <Fragment key={name}>
              <VolumeCaption
                name={name}
                volume={volume}
                className={`@2xl:absolute @2xl:top-[12px] @2xl:p-0 ${captionAt} ${index > 0 ? 'pt-[18px]' : ''}`}
              />
              {stations.map((station) => (
                <RouteLink
                  key={station.to}
                  to={station.to}
                  className={`${STATION_LINK} @2xl:absolute @2xl:h-[26px] @2xl:w-[26px] @2xl:-translate-1/2 @2xl:py-0`}
                  // %-positions are transcribed constants from the reference;
                  // ignored while the stations are a list on a phone.
                  style={{ left: station.left, top: station.top }}
                >
                  <StationMarker kind={station.marker} />
                  <StationLabel
                    station={station}
                    className={`@2xl:absolute @2xl:w-max ${LABEL_AT[station.labelAt]}`}
                  />
                </RouteLink>
              ))}
            </Fragment>
          ))}
        </div>
        <div className="@2xl:grid @2xl:grid-cols-[repeat(2,max-content)] @2xl:gap-x-[52px] @2xl:border-t @2xl:border-ink-nav/22 @2xl:px-[22px] @2xl:py-[12px] @5xl:grid-cols-[repeat(3,max-content)]">
          <VolumeCaption
            name="WORKFLOWS"
            volume={'VOLUME\u00A0III'}
            className="pt-[18px] @2xl:col-span-full @2xl:p-0"
          />
          {WORKFLOWS.map((station) => (
            <RouteLink key={station.to} to={station.to} className={STATION_LINK}>
              <StationMarker kind="ring" />
              <StationLabel station={station} />
            </RouteLink>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-x-[20px] gap-y-[4px] font-mono text-label tracking-[.06em] text-ink-faint @3xl:justify-between">
        <span>◦ PLATE STATION</span>
        <span>◇ GATEWAY</span>
        <span>— — ROUTE</span>
        <span>▸ FOUNDATIONS LEAD TO AGENTS</span>
        <span>SOUNDINGS IN TOKENS</span>
      </div>
    </PlateSheet>
  )
}
