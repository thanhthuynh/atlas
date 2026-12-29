import type { ReactNode } from 'react'
import {
  PlateSheet,
  PlateTitleRow,
  PlateLede,
  PlateCaption,
  PlateFooter,
  PlatePanel,
} from '@/components/PlateSheet'
import type { Route } from '@/components/plotRoutes'
import { RouteDiagram } from '@/components/RouteDiagram'
import { ScaleBars } from '@/components/ScaleBars'
import { Reviewed, Sounding } from '@/components/Sounding'
import { commas } from '@/plates/format'

/** Something a route brought into the window, and what it cost. */
interface Haul {
  name: string
  note: string
  tokens: number
}

// illustrative — design-reference values, not measured
const RETRIEVED: Haul[] = [
  { name: 'doc-14', note: '0.91', tokens: 312 },
  { name: 'doc-07', note: '0.87', tokens: 540 },
  { name: 'doc-22', note: '0.84', tokens: 352 },
]

// illustrative — a made-up project, not measured
const LOOKS: Haul[] = [
  { name: 'Search “expire”', note: '9 matches in 4 files', tokens: 140 },
  { name: 'Open session.ts', note: 'points to SESSION_TTL', tokens: 620 },
  { name: 'Search “SESSION_TTL”', note: '1 match, in config.ts', tokens: 40 },
  { name: 'Open config.ts', note: 'SESSION_TTL = 30 * 60', tokens: 380 },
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

/** What a route brought into the window, item by item, with the total. */
function HaulPanel({
  caption,
  haul,
  total,
}: {
  caption: string
  haul: ReadonlyArray<Haul>
  total: string
}) {
  const sum = haul.reduce((tokens, item) => tokens + item.tokens, 0)
  return (
    <PlatePanel caption={caption} className="flex flex-col">
      <ol>
        {haul.map((item) => (
          <li
            key={item.name}
            className="flex items-baseline justify-between gap-x-[12px] border-t border-ink-nav/18 py-[9px]"
          >
            <div>
              <div className="font-display text-[17px] leading-[1.35] font-medium text-ink-bright">
                {item.name}
              </div>
              <div className="font-mono text-label text-ink-muted">{item.note}</div>
            </div>
            <span className="flex-none font-mono text-label font-medium text-blue">
              {item.tokens} TOK
            </span>
          </li>
        ))}
      </ol>
      <div className="mt-auto flex flex-wrap items-baseline justify-between gap-x-[12px] border-t border-ink-nav/18 pt-[14px]">
        <span className="font-mono text-label font-medium tracking-[.1em] text-gold">{total}</span>
        <span className="font-display text-[20px] font-medium text-gold">{commas(sum)} TOK</span>
      </div>
    </PlatePanel>
  )
}

const LOOK_ROUTES: ReadonlyArray<Route> = [
  { from: 'ask', to: 'search' },
  { from: 'search', to: 'open' },
  { from: 'open', to: 'search', kind: 'return' },
  { from: 'open', to: 'answer' },
]

/** One stop on the second route. */
function Stop({
  id,
  label,
  place,
  children,
}: {
  id: string
  label: string
  /** Where the stop sits once the four stand two by two. */
  place: string
  children: ReactNode
}) {
  return (
    <div
      data-station={id}
      className={`rounded-[3px] border border-gold/35 bg-card px-[16px] py-[14px] ${place}`}
    >
      <div className="font-mono text-label font-medium tracking-[.12em] text-gold">{label}</div>
      <div className="mt-[4px] font-body text-note text-ink-body">{children}</div>
    </div>
  )
}

/** Search as you go: down the page on a phone, round the four corners when wider. */
function LooksDiagram() {
  return (
    <div className="flex items-center rounded-[3px] border border-ink-nav/22 bg-linear-to-b from-panel/50 to-sheet/15 px-[16px] py-[20px] @2xl:px-[28px]">
      <RouteDiagram
        routes={LOOK_ROUTES}
        className="grid w-full items-center gap-y-[44px] @2xl:grid-cols-2 @2xl:gap-x-[64px] @2xl:gap-y-[64px]"
      >
        <Stop id="ask" label="ASK" place="@2xl:col-start-1 @2xl:row-start-1">
          “When does a login expire?”
        </Stop>
        <Stop id="search" label="SEARCH" place="@2xl:col-start-2 @2xl:row-start-1">
          for a word, a name or a path
        </Stop>
        <Stop id="open" label="OPEN" place="@2xl:col-start-2 @2xl:row-start-2">
          whatever looks right, and read it
          <span className="block text-blue">Not enough yet? Search again.</span>
        </Stop>
        <Stop id="answer" label="ANSWER" place="@2xl:col-start-1 @2xl:row-start-2">
          “After 30 minutes. It is set in config.ts.”
        </Stop>
      </RouteDiagram>
    </div>
  )
}

const FITS = [
  {
    route: 'Search by meaning',
    fits: "A large library that changes slowly, asked about in the reader's own words.",
    needs: 'Every document split, embedded and indexed ahead of time, then kept up to date.',
    watch: 'Exact names and error codes. Pair it with keyword search.',
  },
  {
    route: 'Search as you go',
    fits: 'Code, files and pages that change often, and questions that take several steps.',
    needs: 'Only tools to list, search and open, and a model that can choose its next look.',
    watch: 'Time and tokens. Each look is another turn.',
  },
] as const

/** A route's name and its idea, above its drawing. */
function RouteHeading({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <div>
      <PlateCaption className="mb-[6px]">{caption}</PlateCaption>
      <p className="max-w-[76ch] font-body text-note text-ink-body">{children}</p>
    </div>
  )
}

const ROUTE_GRID =
  'grid gap-[20px] @3xl:grid-cols-[minmax(0,5fr)_minmax(0,3fr)] @5xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] @5xl:gap-[28px]'

/** Plate III — two routes to what the window doesn't hold: a prepared store, or a search on the way. */
export function PlateIII() {
  return (
    <PlateSheet label="Plate III — RAG">
      <PlateTitleRow
        no={'PLATE\u00A0III'}
        title="Bearings from Afar"
        subject="SUBJECT · RETRIEVAL"
      />
      <PlateLede>
        When an answer lies outside the window, it has to be brought in. One route takes bearings on
        a prepared store and fetches the nearest documents. The other searches as it goes, the way
        you would look through a folder.
      </PlateLede>

      <div className="flex flex-col gap-[18px]">
        <RouteHeading caption="ROUTE ONE · SEARCH BY MEANING">
          Every document is turned into a point ahead of time. The question becomes a point too, and
          the nearest documents are fetched: the closer the point, the closer the meaning.
        </RouteHeading>
        <div className={ROUTE_GRID}>
          <VectorSpacePanel />
          <HaulPanel caption="RETRIEVED → CONTEXT" haul={RETRIEVED} total="TOP-3 INJECTED" />
        </div>
        <ol className="flex flex-col gap-x-[14px] gap-y-[8px] font-mono text-label font-medium @2xl:flex-row @2xl:flex-wrap @2xl:items-center">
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
      </div>

      <div className="flex flex-col gap-[18px] border-t border-gold/30 pt-[24px]">
        <RouteHeading caption="ROUTE TWO · SEARCH AS YOU GO">
          Nothing is prepared. An agent searches, opens what looks right, and lets each thing it
          reads decide the next look. This is often called agentic search.
        </RouteHeading>
        <div className={ROUTE_GRID}>
          <LooksDiagram />
          <HaulPanel caption="LOOKS → CONTEXT" haul={LOOKS} total="4 LOOKS" />
        </div>
      </div>

      <div className="border-t border-gold/30 pt-[24px]">
        <PlateCaption>WHICH ROUTE FITS</PlateCaption>
        <div className="grid gap-x-[40px] gap-y-[26px] @3xl:grid-cols-2">
          {FITS.map((entry) => (
            <div key={entry.route}>
              <h4 className="mb-[8px] font-display text-[19px] leading-[1.35] font-medium text-ink-bright">
                {entry.route}
              </h4>
              <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-[18px] gap-y-[8px] font-body text-note text-ink-body">
                {(
                  [
                    ['FITS', entry.fits],
                    ['NEEDS', entry.needs],
                    ['WATCH FOR', entry.watch],
                  ] as const
                ).map(([term, text]) => (
                  <div key={term} className="contents">
                    <dt className="pt-[3px] font-mono text-label font-medium tracking-[.08em] text-ink-muted">
                      {term}
                    </dt>
                    <dd>{text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </div>

      <Sounding
        plate="plate-iii"
        teaser="How three fixes cut failed searches by two thirds, and when to skip searching."
        example={{
          title: 'Three fixes to one search',
          body: (
            <>
              <p>
                In 2024 Anthropic measured how often a search by meaning left the right passage out
                of its top 20 results. Then it added three fixes, one on top of another.
              </p>
              <ScaleBars
                bars={[
                  { label: 'Search by meaning alone', value: 5.7, display: '5.7%' },
                  { label: '+ context on each passage', value: 3.7, display: '3.7%' },
                  { label: '+ keyword search', value: 2.9, display: '2.9%' },
                  { label: '+ a second ranking', value: 1.9, display: '1.9%', highlight: true },
                ]}
              />
              <p>
                The first fix is the least obvious. A passage that says “revenue grew by 3%” is hard
                to find if it never names the company, so a model adds a line that does.
              </p>
            </>
          ),
        }}
        tradeOff={{
          title: 'Prepared ahead, or found on the way',
          body: (
            <>
              <p>
                An index answers in one quick lookup, but someone has to build it, and it falls out
                of date as documents change. Searching on the way always reads the current files,
                but it is slower and uses more of the window. Many agents mix the two.
              </p>
              <p>
                In a 2026 study of 116 questions, plain text search usually beat vector search, but
                scores also depended heavily on the software around the model.
              </p>
              <p>
                And if everything fits, skip both. Anthropic&apos;s advice in 2024 was to put the
                whole library in the prompt when it is under 200,000 tokens, or about 500 pages.
              </p>
            </>
          ),
        }}
        figures="The failure rates are Anthropic's published results. The documents, scores, files and token counts on the plate are made up."
      />

      <PlateFooter left={<Reviewed plate="plate-iii" />} right="TWO ROUTES, ONE ANSWER" />
    </PlateSheet>
  )
}
