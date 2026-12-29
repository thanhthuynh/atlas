import {
  PlateSheet,
  PlateTitleRow,
  PlateLede,
  PlateFooter,
  PlatePanel,
} from '@/components/PlateSheet'

/**
 * Plate V — The Self-Directed Survey (Agents).
 *
 * A "THE AGENT LOOP" panel (three-station dashed gold circuit with GOAL in /
 * ANSWER out) beside an "INSTRUMENTS" tool list and a "RUN LOG" of annotated
 * steps; the three stack on a narrow sheet.
 */

// illustrative — design-reference values, not measured
const INSTRUMENTS = [
  { name: 'Search', gloss: 'the open web' },
  { name: 'Retrieve', gloss: 'the document store' },
  { name: 'Code', gloss: 'write & run' },
  { name: 'Compute', gloss: 'exact arithmetic' },
  { name: 'Memory', gloss: 'recall earlier notes' },
] as const

// illustrative — design-reference values, not measured
const RUN_LOG = [
  {
    step: 'STEP 01',
    note: '▸ 3 sources',
    reason: 'reason → "I need current figures" · ',
    call: 'search("2026 revenue")',
  },
  {
    step: 'STEP 02',
    note: '▸ value = 4.1%',
    reason: 'reason → "extract the value" · ',
    call: 'read(source 1)',
  },
  {
    step: 'STEP 03',
    note: '✓ done',
    reason: 'reason → "the goal is met" · ',
    call: 'finish(answer)',
  },
] as const

/** The three loop stations on the 470×370 circuit (Reason / Act / Observe). */
const LOOP_STATIONS = [
  { cx: 235, cy: 98 },
  { cx: 328.5, cy: 260 },
  { cx: 141.5, cy: 260 },
] as const

/** Dashed gold arcs between stations; arrowheads via marker-mid at each arc join. */
const LOOP_ARCS = [
  'M235,98 A108,108 0 0 1 328.5,152 A108,108 0 0 1 328.5,260',
  'M328.5,260 A108,108 0 0 1 235,314 A108,108 0 0 1 141.5,260',
  'M141.5,260 A108,108 0 0 1 141.5,152 A108,108 0 0 1 235,98',
] as const

const STATION_NAME =
  'font-display text-[17px] leading-[1.35] font-medium whitespace-nowrap text-ink-bright'
const STATION_GLOSS = 'font-body text-note leading-[1.3] whitespace-nowrap text-ink-soft'
const TERMINAL = 'absolute top-[53%] font-mono text-label font-medium text-gold'

/**
 * The circuit scales as one piece; its HTML labels are pinned to the same
 * points in percentages, so they keep their size.
 */
function AgentLoopPanel() {
  return (
    <PlatePanel caption="THE AGENT LOOP" className="flex flex-col">
      <div className="relative mx-[-10px] my-auto aspect-[470/370]">
        <svg aria-hidden="true" viewBox="0 0 470 370" className="absolute inset-0 h-full w-full">
          <defs>
            <marker
              id="pv-loopArr"
              markerWidth="9"
              markerHeight="9"
              refX="4.5"
              refY="4.5"
              orient="auto"
            >
              <path d="M0,0 L9,4.5 L0,9 z" fill="#d8a657" />
            </marker>
            <marker
              id="pv-ioArr"
              markerWidth="10"
              markerHeight="10"
              refX="10"
              refY="5"
              orient="auto"
            >
              <path d="M0,0 L10,5 L0,10 z" fill="#d8a657" />
            </marker>
          </defs>
          {LOOP_ARCS.map((d) => (
            <path
              key={d}
              d={d}
              fill="none"
              stroke="#d8a657"
              strokeWidth="1.6"
              strokeDasharray="2 7"
              markerMid="url(#pv-loopArr)"
            />
          ))}
          {LOOP_STATIONS.map(({ cx, cy }) => (
            <g key={`${cx}-${cy}`}>
              <circle
                cx={cx}
                cy={cy}
                r="10"
                fill="none"
                stroke="#d8a657"
                strokeWidth="1"
                opacity="0.35"
              />
              <circle cx={cx} cy={cy} r="5" fill="#0d1522" stroke="#d8a657" strokeWidth="2" />
            </g>
          ))}
          <line
            x1="14"
            y1="206"
            x2="120"
            y2="206"
            stroke="#d8a657"
            strokeWidth="1.6"
            markerEnd="url(#pv-ioArr)"
          />
          <line
            x1="350"
            y1="206"
            x2="456"
            y2="206"
            stroke="#d8a657"
            strokeWidth="1.6"
            markerEnd="url(#pv-ioArr)"
          />
        </svg>
        <div className="absolute inset-x-0 bottom-[78%] text-center">
          <div className={STATION_NAME}>
            <span className="text-gold">1</span> · Reason
          </div>
          <div className={STATION_GLOSS}>plan the next step</div>
        </div>
        <div className="absolute top-[77.5%] left-[66%] @sm:top-[75.5%] @sm:left-[68%]">
          <div className={STATION_NAME}>
            <span className="text-gold">2</span> · Act
          </div>
          <div className={STATION_GLOSS}>call a tool</div>
        </div>
        <div className="absolute top-[77.5%] left-[2%] @sm:top-[75.5%] @sm:right-[68%] @sm:left-auto @sm:text-right">
          <div className={STATION_NAME}>
            <span className="text-gold">3</span> · Observe
          </div>
          <div className={STATION_GLOSS}>read the result</div>
        </div>
        <div className="absolute top-[55.7%] left-1/2 w-[104px] -translate-1/2 text-center">
          <div className={STATION_NAME}>Agent</div>
          <div className="font-mono text-label leading-[1.35] text-balance text-ink-muted">
            ↻ loops until done
          </div>
        </div>
        <div className={`${TERMINAL} left-[3%] -translate-y-full`}>GOAL</div>
        <div className={`${TERMINAL} right-[3%] -translate-y-full`}>ANSWER</div>
      </div>
    </PlatePanel>
  )
}

function InstrumentsPanel() {
  return (
    <PlatePanel caption="INSTRUMENTS">
      {INSTRUMENTS.map(({ name, gloss }) => (
        <div key={name} className="flex items-baseline gap-[12px] py-[3px]">
          <span className="h-[8px] w-[8px] flex-none bg-gold" />
          <span className="w-[80px] flex-none font-display text-[17px] font-medium text-ink-bright">
            {name}
          </span>
          <span className="font-body text-note text-ink-soft">{gloss}</span>
        </div>
      ))}
    </PlatePanel>
  )
}

function RunLogPanel() {
  return (
    <PlatePanel caption="RUN LOG">
      {RUN_LOG.map(({ step, note, reason, call }) => (
        <div key={step} className="border-t border-ink-nav/14 py-[8px]">
          <div className="flex justify-between gap-[12px] font-mono text-label">
            <span className="font-medium tracking-[.1em] text-gold">{step}</span>
            <span className="text-ink-muted">{note}</span>
          </div>
          <div className="mt-[2px] font-body text-note text-ink-body">
            {reason}
            <span className="font-mono text-[13px] whitespace-nowrap text-ink-bright">{call}</span>
          </div>
        </div>
      ))}
    </PlatePanel>
  )
}

export function PlateV() {
  return (
    <PlateSheet label="Plate V — Agents">
      <PlateTitleRow no="PLATE V" title="The Self-Directed Survey" subject="SUBJECT · AGENTS" />
      <PlateLede>
        Give a model a goal, a set of instruments, and room to act — and it becomes an agent:
        charting its own course, one observation at a time.
      </PlateLede>
      <div className="grid gap-[20px] @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <AgentLoopPanel />
        <div className="flex flex-col gap-[20px]">
          <InstrumentsPanel />
          <RunLogPanel />
        </div>
      </div>
      <PlateFooter left="SURVEYED MMXXVI · THE ATLAS" right="VOL. II · AGENTS" />
    </PlateSheet>
  )
}
