import {
  PlateSheet,
  PlateTitleRow,
  PlateLede,
  PlateCaption,
  PlateFooter,
} from '@/components/PlateSheet'

// 45° gold hatch for the Reserved segment — exact repeating gradient from the
// design reference; Tailwind can't express this cleanly as a utility.
const reservedHatch = {
  background:
    'repeating-linear-gradient(45deg, rgba(216,166,87,.7) 0 2px, rgba(216,166,87,.12) 2px 7px)',
} as const

interface WindowSegment {
  name: string
  tokens: string
  /** Segment size in thousands of tokens; the bar is drawn to this scale. */
  size: number
  /** Label centre, % of bar width — nudged apart where segments are slivers. */
  labelX: number
  /** Bar fill utility classes; empty for the hatched Reserved segment. */
  fill: string
  hatch?: boolean
  countClass: string
  nameClass: string
  leaderClass: string
}

// illustrative — design-reference values, not measured
const SEGMENTS: WindowSegment[] = [
  {
    name: 'System',
    tokens: '0.4K',
    size: 0.4,
    labelX: 4,
    fill: 'bg-gold',
    countClass: 'text-gold',
    nameClass: 'text-ink-bright',
    leaderClass: 'stroke-gold/45',
  },
  {
    name: 'Retrieved',
    tokens: '1.2K',
    size: 1.2,
    labelX: 15,
    fill: 'bg-blue',
    countClass: 'text-blue',
    nameClass: 'text-ink-bright',
    leaderClass: 'stroke-gold/45',
  },
  {
    name: 'Conversation',
    tokens: '73K',
    size: 73,
    labelX: 29.8,
    fill: 'bg-gold/50',
    countClass: 'text-gold',
    nameClass: 'text-ink-bright',
    leaderClass: 'stroke-gold/45',
  },
  {
    name: 'Input',
    tokens: '0.2K',
    size: 0.2,
    labelX: 53,
    fill: 'bg-ink-bright',
    countClass: 'text-ink-bright',
    nameClass: 'text-ink-bright',
    leaderClass: 'stroke-gold/45',
  },
  {
    name: 'Reserved',
    tokens: '4K',
    size: 4,
    labelX: 65,
    fill: '',
    hatch: true,
    countClass: 'text-gold',
    nameClass: 'text-ink-bright',
    leaderClass: 'stroke-gold/45',
  },
  {
    name: 'Open',
    tokens: '49K',
    size: 49.2,
    labelX: 80.8,
    fill: 'bg-gold/6',
    countClass: 'text-ink-faint',
    nameClass: 'text-ink-muted',
    leaderClass: 'stroke-gold/25',
  },
]

/** Window size in thousands of tokens; the segments above sum to it. */
const WINDOW_SIZE = 128

/** Segment width and centre as percentages of the bar, true to the axis. */
const SCALED_SEGMENTS = SEGMENTS.map((seg, i) => {
  const start = SEGMENTS.slice(0, i).reduce((sum, s) => sum + s.size, 0)
  return {
    ...seg,
    width: (seg.size / WINDOW_SIZE) * 100,
    centre: ((start + seg.size / 2) / WINDOW_SIZE) * 100,
  }
})

interface Note {
  heading: string
  body: string
}

const NOTES: Note[] = [
  {
    heading: 'WHY IT MATTERS',
    body: 'Everything the model weighs — instructions, history, sources, your question — must fit inside this single budget.',
  },
  {
    heading: 'WHEN IT OVERFLOWS',
    body: 'Fill the window and the oldest soundings slip past the edge — the model can no longer see them.',
  },
  {
    heading: 'THE COST',
    body: 'Attention compares every token with every other, so a longer window is slower and dearer to chart.',
  },
]

const AXIS_LABELS = ['0', '32K', '64K', '96K', '128K']

/** Plate I — the 128K context-window transect. */
export function PlateI() {
  return (
    <PlateSheet label="Plate I — Context Window">
      <PlateTitleRow
        no={'PLATE\u00A0I'}
        title="The Boundaries of Memory"
        subject="SUBJECT · CONTEXT"
      />
      <PlateLede>
        A model holds only so much in view at once. This transect surveys a 128,000-token window —
        what fills it, and what slips past the edge when it overflows.
      </PlateLede>

      <div>
        <div className="mb-[8px] flex justify-between font-mono text-label tracking-[.08em] text-ink-faint">
          {AXIS_LABELS.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>

        <div
          aria-hidden="true"
          className="flex h-[64px] overflow-hidden rounded-[2px] border border-gold/45 @2xl:h-[84px]"
        >
          {SCALED_SEGMENTS.map((seg) => (
            <div
              key={seg.name}
              className={`flex-none ${seg.fill}`}
              style={{ width: `${seg.width}%`, ...(seg.hatch ? reservedHatch : {}) }}
            />
          ))}
        </div>

        {/* Leaders fan out from each true-scale segment to a readable label.
            A phone has no room for that, so there the labels become a key. */}
        <svg aria-hidden="true" className="hidden h-[34px] w-full overflow-visible @2xl:block">
          {SCALED_SEGMENTS.map((seg) => (
            <line
              key={seg.name}
              x1={`${seg.centre}%`}
              y1="0"
              x2={`${seg.labelX}%`}
              y2="30"
              strokeWidth="1"
              className={seg.leaderClass}
            />
          ))}
        </svg>
        <ul className="mt-[10px] @2xl:relative @2xl:mt-0 @2xl:h-[48px]">
          {SCALED_SEGMENTS.map((seg) => (
            <li
              key={seg.name}
              className="flex items-center gap-[12px] border-b border-ink-nav/18 py-[7px] @2xl:absolute @2xl:top-0 @2xl:-translate-x-1/2 @2xl:flex-col @2xl:gap-0 @2xl:border-0 @2xl:py-0"
              style={{ left: `${seg.labelX}%` }}
            >
              <span
                aria-hidden="true"
                className={`h-[14px] w-[14px] flex-none rounded-[2px] border border-gold/45 @2xl:hidden ${seg.fill}`}
                style={seg.hatch ? reservedHatch : undefined}
              />
              <span
                className={`order-last font-mono text-label font-medium @2xl:order-none ${seg.countClass}`}
              >
                {seg.tokens}
              </span>
              <span
                className={`flex-1 font-display text-[16px] leading-[1.4] font-medium @2xl:text-[15px] @5xl:text-[16px] ${seg.nameClass}`}
              >
                {seg.name}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="grid gap-[20px] border-t border-gold/30 pt-[22px] @2xl:grid-cols-3 @2xl:gap-[28px] @5xl:gap-[44px]">
        {NOTES.map((note) => (
          <div key={note.heading}>
            <PlateCaption className="mb-[7px]">{note.heading}</PlateCaption>
            <p className="font-body text-note text-ink-body">{note.body}</p>
          </div>
        ))}
      </div>

      <PlateFooter left="SURVEYED MMXXVI · THE ATLAS" right="BAR DRAWN TO SCALE · 128K TOKENS" />
    </PlateSheet>
  )
}
