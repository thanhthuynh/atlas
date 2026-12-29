import { PlateSheet, PlateTitleRow, PlateLede, PlatePanel } from '@/components/PlateSheet'

interface RetrievedDoc {
  id: string
  score: string
  tokens: string
}

// illustrative — design-reference values, not measured
const RETRIEVED: RetrievedDoc[] = [
  { id: 'doc-14', score: '0.91', tokens: '312 TOK' },
  { id: 'doc-07', score: '0.87', tokens: '540 TOK' },
  { id: 'doc-22', score: '0.84', tokens: '352 TOK' },
]

const PIPELINE_STEPS = [
  'EMBED QUERY',
  'SEARCH STORE',
  'RANK BY DISTANCE',
  'TAKE TOP-3',
  'ANSWER FROM SOURCES',
]

/** The survey's own units; the panel scales, its labels don't. */
const SURVEY = { width: 640, height: 400 } as const
const QUERY = { x: 130, y: 200 } as const
/** Survey units between similarity 1.00 (on the query) and 0.00. */
const DISTANCE_SCALE = 680

/** Where a label hangs off its dot. */
const LABEL_AT = {
  above: '-translate-x-1/2 -translate-y-[calc(100%+9px)]',
  below: '-translate-x-1/2 translate-y-[9px]',
  right: 'translate-x-[13px] -translate-y-1/2',
} as const

interface SurveyedDoc {
  /** Set for the retrieved top-3 only. */
  id?: string
  score: string
  /** Degrees clockwise from due east, as seen from the query. */
  bearing: number
  labelAt: keyof typeof LABEL_AT
}

// illustrative — design-reference values, not measured
const BEARINGS: SurveyedDoc[] = [
  { id: 'doc-14', score: '0.91', bearing: -62, labelAt: 'above' },
  { id: 'doc-07', score: '0.87', bearing: 2, labelAt: 'right' },
  { id: 'doc-22', score: '0.84', bearing: 58, labelAt: 'below' },
  { score: '0.52', bearing: -25, labelAt: 'right' },
  { score: '0.47', bearing: 22, labelAt: 'right' },
  { score: '0.41', bearing: -9, labelAt: 'right' },
  { score: '0.33', bearing: 11, labelAt: 'above' },
]

// The plate says nearness is similarity, so each document sits exactly
// (1 − score) from the query, to scale (unit-tested). Only the bearing is free.
const SURVEYED_DOCS = BEARINGS.map((doc) => {
  const distance = (1 - Number(doc.score)) * DISTANCE_SCALE
  const angle = (doc.bearing * Math.PI) / 180
  return {
    ...doc,
    x: QUERY.x + distance * Math.cos(angle),
    y: QUERY.y + distance * Math.sin(angle),
  }
})

/** A point on the survey, as percentages of the panel. */
const at = ({ x, y }: { x: number; y: number }) => ({
  left: `${(x / SURVEY.width) * 100}%`,
  top: `${(y / SURVEY.height) * 100}%`,
})

/**
 * The vector-space survey. The drawing scales as one piece; the HTML labels are
 * pinned to the same points in percentages, so they keep their size.
 */
function VectorSpacePanel() {
  return (
    <div className="flex flex-col justify-between rounded-[3px] border border-ink-nav/22 bg-linear-to-b from-panel/50 to-sheet/15">
      <div className="relative aspect-[8/5]">
        <svg
          viewBox={`0 0 ${SURVEY.width} ${SURVEY.height}`}
          aria-hidden="true"
          className="absolute inset-0 h-full w-full"
        >
          {SURVEYED_DOCS.map((doc) => (
            <line
              key={doc.score}
              x1={QUERY.x}
              y1={QUERY.y}
              x2={doc.x}
              y2={doc.y}
              {...(doc.id
                ? { stroke: 'var(--color-gold)', strokeWidth: '1.5' }
                : {
                    stroke: 'var(--color-ink-dim)',
                    strokeWidth: '1',
                    strokeDasharray: '2 6',
                    opacity: '0.6',
                  })}
            />
          ))}
          <circle
            cx={QUERY.x}
            cy={QUERY.y}
            r="8"
            fill="var(--color-sheet)"
            stroke="var(--color-gold)"
            strokeWidth="2"
          />
          <circle
            cx={QUERY.x}
            cy={QUERY.y}
            r="15"
            fill="none"
            stroke="var(--color-gold)"
            strokeWidth="1"
            opacity="0.4"
          />
          {SURVEYED_DOCS.map((doc) => (
            <circle
              key={doc.score}
              data-score={doc.score}
              cx={doc.x}
              cy={doc.y}
              {...(doc.id
                ? { r: '7', fill: 'var(--color-gold)' }
                : {
                    r: '6',
                    fill: 'var(--color-sheet)',
                    stroke: 'var(--color-ink-dim)',
                    strokeWidth: '1.5',
                  })}
            />
          ))}
        </svg>
        <div
          className="absolute -translate-x-[calc(100%+12px)] -translate-y-1/2 font-mono text-label font-medium text-gold"
          style={at(QUERY)}
        >
          QUERY
        </div>
        {SURVEYED_DOCS.map((doc) => (
          <div
            key={doc.score}
            className={`absolute font-mono text-label whitespace-nowrap ${LABEL_AT[doc.labelAt]} ${
              doc.id ? 'font-medium text-gold' : 'text-ink-faint'
            }`}
            style={at(doc)}
          >
            {doc.id ? `${doc.id} · ${doc.score}` : doc.score}
          </div>
        ))}
      </div>
      <div className="px-[14px] pb-[10px] font-mono text-label tracking-[.06em] text-ink-faint">
        VECTOR STORE · 12,400 DOCS
      </div>
    </div>
  )
}

/** Plate III — retrieval as bearings taken on a vector store. */
export function PlateIII() {
  return (
    <PlateSheet label="Plate III — RAG">
      <PlateTitleRow
        no={'PLATE\u00A0III'}
        title="Bearings from Afar"
        subject="SUBJECT · RETRIEVAL"
      />
      <PlateLede>
        When an answer lies beyond memory, retrieval takes bearings on a store of documents and
        brings the nearest few into view. Distance is similarity — the closer the chart, the better
        the match.
      </PlateLede>

      <div className="grid gap-[20px] @3xl:grid-cols-[minmax(0,5fr)_minmax(0,3fr)] @5xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] @5xl:gap-[28px]">
        <VectorSpacePanel />

        <PlatePanel caption="RETRIEVED → CONTEXT" className="flex flex-col">
          {RETRIEVED.map((doc) => (
            <div
              key={doc.id}
              className="flex items-baseline justify-between border-t border-ink-nav/18 py-[10px]"
            >
              <div>
                <div className="font-display text-[17px] font-medium text-ink-bright">{doc.id}</div>
                <div className="font-mono text-label text-ink-muted">{doc.score}</div>
              </div>
              <span className="font-mono text-label font-medium text-blue">{doc.tokens}</span>
            </div>
          ))}
          <div className="mt-auto flex flex-wrap items-baseline justify-between gap-x-[12px] border-t border-ink-nav/18 pt-[14px]">
            <span className="font-mono text-label font-medium tracking-[.1em] text-gold">
              TOP-3 INJECTED
            </span>
            <span className="font-display text-[20px] font-medium text-gold">1,204 TOK</span>
          </div>
        </PlatePanel>
      </div>

      <ol className="flex flex-col gap-x-[14px] gap-y-[8px] border-t border-gold/30 pt-[18px] font-mono text-label font-medium @2xl:flex-row @2xl:flex-wrap @2xl:items-center">
        {PIPELINE_STEPS.map((step, i) => (
          <li key={step} className="flex items-center gap-x-[14px]">
            {i > 0 && (
              <span aria-hidden="true" className="hidden text-gold @2xl:inline">
                →
              </span>
            )}
            <span className={i === PIPELINE_STEPS.length - 1 ? 'text-gold' : 'text-ink-bright'}>
              <span className="text-gold">{`0${i + 1}`}</span> {step}
            </span>
          </li>
        ))}
      </ol>
    </PlateSheet>
  )
}
