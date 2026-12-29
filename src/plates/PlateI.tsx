import { PlateSheet, PlateTitleRow, PlateLede, PlateFooter } from '@/components/PlateSheet'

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

      <div className="flex flex-1 flex-col justify-center">
        <div className="mb-[9px] flex justify-between font-mono text-[10px] tracking-[.08em] text-ink-faint">
          {AXIS_LABELS.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>

        <div
          aria-hidden="true"
          className="flex h-[78px] overflow-hidden rounded-[2px] border border-gold/45"
        >
          {SCALED_SEGMENTS.map((seg) => (
            <div
              key={seg.name}
              className={`flex-none ${seg.fill}`}
              style={{ width: `${seg.width}%`, ...(seg.hatch ? reservedHatch : {}) }}
            />
          ))}
        </div>

        {/* Leaders fan out from each true-scale segment to a readable label. */}
        <svg aria-hidden="true" className="h-[34px] w-full overflow-visible">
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
        <div className="relative h-[40px]">
          {SCALED_SEGMENTS.map((seg) => (
            <div
              key={seg.name}
              className="absolute top-0 -translate-x-1/2 text-center"
              style={{ left: `${seg.labelX}%` }}
            >
              <div className={`font-mono text-[11px] font-medium ${seg.countClass}`}>
                {seg.tokens}
              </div>
              <div className={`mt-[2px] font-display text-[13px] font-medium ${seg.nameClass}`}>
                {seg.name}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-[repeat(3,1fr)] gap-[40px] border-t border-gold/30 pt-[22px]">
        {NOTES.map((note) => (
          <div key={note.heading}>
            <div className="mb-[9px] font-mono text-[11px] font-medium tracking-[.12em] text-gold">
              {note.heading}
            </div>
            <p className="font-body text-[13px] leading-[1.5] text-ink-body">{note.body}</p>
          </div>
        ))}
      </div>

      <PlateFooter
        left="SURVEYED MMXXVI · THE ATLAS"
        right="BAR DRAWN TO SCALE · 128K TOKENS"
        className="mt-[20px]"
      />
    </PlateSheet>
  )
}
