import {
  PlateSheet,
  PlateTitleRow,
  PlateLede,
  PlateFooter,
  PlatePanel,
} from '@/components/PlateSheet'

/**
 * Plate VII — The Circuit (Loops).
 *
 * A "THE CIRCUIT" panel with a three-station reason→act→observe ring and
 * goal-met exit line, beside an "ITERATIONS" turn log and a "STOP CONDITIONS"
 * list; the three stack on a narrow sheet.
 */

// illustrative — design-reference values, not measured
const TURNS = [
  { turn: 'TURN 01', tool: 'search', result: '3 sources found', status: '↺ continue', done: false },
  { turn: 'TURN 02', tool: 'read', result: 'value = 4.1%', status: '↺ continue', done: false },
  { turn: 'TURN 03', tool: 'finish', result: 'goal met', status: '✓ done', done: true },
] as const

const STOP_CONDITIONS = [
  { glyph: '✓', term: 'goal met', gloss: 'the answer satisfies the task' },
  { glyph: '◷', term: 'step limit', gloss: 'a maximum number of turns is reached' },
  { glyph: '⊘', term: 'no progress', gloss: 'observations stop changing' },
] as const

/** Dashed gold arcs of the 470×310 circuit (Reason → Act → Observe → Reason). */
const CIRCUIT_ARCS = [
  'M235,62 A118,118 0 0 1 337,239',
  'M337,239 A118,118 0 0 1 133,239',
  'M133,239 A118,118 0 0 1 235,62',
] as const

/** The three circuit stations. */
const CIRCUIT_STATIONS = [
  { cx: 235, cy: 62 },
  { cx: 337, cy: 239 },
  { cx: 133, cy: 239 },
] as const

const STATION_NAME = 'absolute font-display text-[17px] font-medium text-ink-bright'

/**
 * The circuit scales as one piece; its HTML labels are pinned to the same
 * points in percentages, so they keep their size.
 */
function CircuitPanel() {
  return (
    <PlatePanel caption="THE CIRCUIT" className="flex flex-col">
      <div className="relative mx-[-10px] my-auto aspect-[470/310]">
        <svg aria-hidden="true" viewBox="0 0 470 310" className="absolute inset-0 h-full w-full">
          <defs>
            <marker
              id="pvii-arrL"
              markerWidth="9"
              markerHeight="9"
              refX="4.5"
              refY="4.5"
              orient="auto"
            >
              <path d="M0,0 L9,4.5 L0,9 z" fill="#d8a657" />
            </marker>
          </defs>
          {CIRCUIT_ARCS.map((d) => (
            <path
              key={d}
              d={d}
              fill="none"
              stroke="#d8a657"
              strokeWidth="1.5"
              strokeDasharray="2 7"
              markerEnd="url(#pvii-arrL)"
            />
          ))}
          {CIRCUIT_STATIONS.map(({ cx, cy }) => (
            <circle
              key={`${cx}-${cy}`}
              cx={cx}
              cy={cy}
              r="9"
              fill="#0d1522"
              stroke="#d8a657"
              strokeWidth="2"
            />
          ))}
          <circle cx="235" cy="146" r="2.5" fill="#d8a657" />
        </svg>
        <div className={`${STATION_NAME} inset-x-0 bottom-[85%] text-center`}>Reason</div>
        <div
          className={`${STATION_NAME} top-[92%] left-[66%] -translate-y-1/2 @xs:top-[77.1%] @xs:left-[75.5%]`}
        >
          Act
        </div>
        <div
          className={`${STATION_NAME} top-[92%] right-[66%] -translate-y-1/2 @xs:top-[77.1%] @xs:right-[75.5%]`}
        >
          Observe
        </div>
        <div className="absolute inset-x-0 top-[61%] -translate-y-1/2 text-center">
          <div className="font-display text-[17px] leading-[1.35] font-medium text-gold">Loop</div>
          <div className="font-mono text-label text-ink-muted">turn 3 / 3</div>
        </div>
      </div>
      <div className="mt-[14px] flex items-baseline justify-center gap-[10px]">
        <span className="h-[9px] w-[9px] flex-none rotate-45 bg-gold" />
        <span className="font-body text-note text-ink-soft">
          goal met? <span className="text-ink-muted">no ↺ loop</span> ·{' '}
          <span className="text-gold">yes ▸ answer</span>
        </span>
      </div>
    </PlatePanel>
  )
}

function IterationsPanel() {
  return (
    <PlatePanel caption="ITERATIONS">
      {TURNS.map(({ turn, tool, result, status, done }) => (
        <div
          key={turn}
          className="grid grid-cols-[62px_1fr_auto] items-baseline gap-x-[12px] border-t border-ink-nav/14 py-[9px] font-mono text-[13px] font-medium @5xl:grid-cols-[62px_64px_1fr_auto]"
        >
          <span className="text-gold">{turn}</span>
          <span className="text-ink-bright">{tool}</span>
          <span className="col-span-2 col-start-2 row-start-2 font-body text-note font-normal text-ink-body @5xl:col-span-1 @5xl:col-start-3 @5xl:row-start-1">
            {result}
          </span>
          <span className={`text-label ${done ? 'text-gold' : 'text-ink-muted'}`}>{status}</span>
        </div>
      ))}
    </PlatePanel>
  )
}

function StopConditionsPanel() {
  return (
    <PlatePanel caption="STOP CONDITIONS">
      <div className="flex flex-col gap-[10px]">
        {STOP_CONDITIONS.map(({ glyph, term, gloss }) => (
          <div
            key={term}
            className="grid grid-cols-[16px_1fr] items-baseline gap-x-[12px] @2xl:grid-cols-[16px_96px_1fr]"
          >
            <span className="font-mono text-[14px] font-medium text-gold">{glyph}</span>
            <span className="font-display text-[17px] font-medium text-ink-bright">{term}</span>
            <span className="col-start-2 font-body text-note text-ink-soft @2xl:col-start-3">
              {gloss}
            </span>
          </div>
        ))}
      </div>
    </PlatePanel>
  )
}

export function PlateVII() {
  return (
    <PlateSheet label="Plate VII — Loops">
      <PlateTitleRow no="PLATE VII" title="The Circuit" subject="SUBJECT · LOOPS" />
      <PlateLede>
        The agent&apos;s route is a circuit, not a line. It runs the same three steps — reason, act,
        observe — turn after turn, until the goal is reached or the journey is called.
      </PlateLede>
      <div className="grid gap-[20px] @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <CircuitPanel />
        <div className="flex flex-col gap-[20px]">
          <IterationsPanel />
          <StopConditionsPanel />
        </div>
      </div>
      <PlateFooter left="SURVEYED MMXXVI · THE ATLAS" right="UNTIL GOAL OR LIMIT" />
    </PlateSheet>
  )
}
