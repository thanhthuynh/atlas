import { Fragment } from 'react'
import { PlateSheet, PlateTitleRow, PlateLede } from '@/components/PlateSheet'

// Panel wash — exact gradient string from the design reference
// (panel at .5 fading to sheet at .15).
const panelWash = {
  background: 'linear-gradient(180deg, rgba(18,32,58,.5), rgba(13,21,34,.15))',
} as const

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

// Steps 01–04 of the retrieval pipeline; 05 is the gold terminus rendered apart.
const PIPELINE_STEPS = ['EMBED QUERY', 'SEARCH STORE', 'RANK BY DISTANCE', 'TAKE TOP-3']

/** The query's position on the 760×360 survey. */
const QUERY = { x: 90, y: 180 } as const

interface SurveyedDoc {
  /** Set for the retrieved top-3 only. */
  id?: string
  score: string
  x: number
  y: number
  labelAt: string
}

// The plate says nearness is similarity, so distance from QUERY must rise as
// the score falls (unit-tested).
// illustrative — design-reference values, not measured
const SURVEYED_DOCS: SurveyedDoc[] = [
  { id: 'doc-14', score: '0.91', x: 150, y: 80, labelAt: 'top-[54px] left-[165px]' },
  { id: 'doc-07', score: '0.87', x: 225, y: 150, labelAt: 'top-[132px] left-[240px]' },
  { id: 'doc-22', score: '0.84', x: 240, y: 290, labelAt: 'top-[296px] left-[255px]' },
  { score: '0.52', x: 430, y: 70, labelAt: 'top-[50px] left-[444px]' },
  { score: '0.47', x: 540, y: 250, labelAt: 'top-[230px] left-[554px]' },
  { score: '0.41', x: 650, y: 130, labelAt: 'top-[110px] left-[664px]' },
  { score: '0.33', x: 700, y: 305, labelAt: 'top-[318px] left-[648px]' },
]

/**
 * The 760×360 vector-space survey. Colors reference theme tokens via CSS variables.
 */
function VectorSpacePanel() {
  return (
    <div
      className="relative h-[360px] w-[760px] flex-[0_0_760px] rounded-[2px] border border-ink-nav/22"
      style={panelWash}
    >
      <svg
        viewBox="0 0 760 360"
        preserveAspectRatio="none"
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
          cx="90"
          cy="180"
          r="8"
          fill="var(--color-sheet)"
          stroke="var(--color-gold)"
          strokeWidth="2"
        />
        <circle
          cx="90"
          cy="180"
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
      <div className="absolute top-[198px] left-[40px] font-mono text-[10px] font-medium tracking-[.1em] text-gold">
        QUERY
      </div>
      {SURVEYED_DOCS.map((doc) => (
        <div
          key={doc.score}
          className={`absolute font-mono text-[11px] ${doc.labelAt} ${
            doc.id ? 'font-medium text-gold' : 'text-ink-faint'
          }`}
        >
          {doc.id ? `${doc.id} · ${doc.score}` : doc.score}
        </div>
      ))}
      <div className="absolute bottom-[10px] left-[14px] font-mono text-[10px] tracking-[.1em] text-ink-dim">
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
      <PlateLede className="mt-[18px] mb-[22px] max-w-[660px]">
        When an answer lies beyond memory, retrieval takes bearings on a store of documents and
        brings the nearest few into view. Distance is similarity — the closer the chart, the better
        the match.
      </PlateLede>

      <div className="flex flex-1 gap-[28px]">
        <VectorSpacePanel />

        <div className="flex flex-1 flex-col rounded-[2px] border border-gold/25 p-[22px]">
          <div className="mb-[18px] font-mono text-[11px] font-medium tracking-[.14em] text-gold">
            RETRIEVED → CONTEXT
          </div>
          {RETRIEVED.map((doc, i) => (
            <div
              key={doc.id}
              className={`flex items-baseline justify-between border-t border-ink-nav/18 py-[11px] ${
                i === RETRIEVED.length - 1 ? 'border-b' : ''
              }`}
            >
              <div>
                <div className="font-display text-[16px] font-medium text-ink-bright">{doc.id}</div>
                <div className="font-mono text-[11px] text-ink-muted">{doc.score}</div>
              </div>
              <span className="font-mono text-[12px] font-medium text-blue">{doc.tokens}</span>
            </div>
          ))}
          <div className="mt-auto flex items-baseline justify-between pt-[18px]">
            <span className="font-mono text-[11px] font-medium tracking-[.1em] text-gold">
              TOP-3 INJECTED
            </span>
            <span className="font-display text-[20px] font-medium text-gold">1,204 TOK</span>
          </div>
        </div>
      </div>

      <div className="mt-[20px] flex items-center border-t border-gold/30 pt-[20px]">
        {PIPELINE_STEPS.map((step, i) => (
          <Fragment key={step}>
            <span className="font-mono text-[11px] font-medium text-ink-bright">
              <span className="text-gold">{`0${i + 1}`}</span> {step}
            </span>
            <span className="px-[14px] text-gold">→</span>
          </Fragment>
        ))}
        <span className="font-mono text-[11px] font-medium text-gold">
          <span>05</span> ANSWER FROM SOURCES
        </span>
      </div>
    </PlateSheet>
  )
}
