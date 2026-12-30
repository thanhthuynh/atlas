import { useId, useState, type ReactNode } from 'react'
import {
  PlateSheet,
  PlateTitleRow,
  PlateLede,
  PlateCaption,
  PlateFooter,
  PlatePanel,
} from '@/components/PlateSheet'
import { Dial, Gist } from '@/components/controls'
import type { Leg, Route } from '@/components/plotRoutes'
import { RouteDiagram, stationLook } from '@/components/RouteDiagram'
import { ScaleBars } from '@/components/ScaleBars'
import { Reviewed, Sounding } from '@/components/Sounding'
import type { AnalyticsEvent } from '@/analytics/events'
import { commas } from '@/plates/format'

/**
 * Plate III — Bearings from Afar (Retrieval).
 *
 * One question, answered by two routes. The first fetches the nearest documents
 * from a prepared store, and the reader sets how many: too few miss the answer,
 * too many bring in a wrong one. The second searches as it goes, and the reader
 * can go back to any step of it. Either way, a panel counts what reaches the window.
 */

/** Something a route brought into the window, and what it cost. */
interface Haul {
  name: string
  note: string
  tokens: number
}

const tokensOf = (haul: ReadonlyArray<{ tokens: number }>) =>
  haul.reduce((sum, { tokens }) => sum + tokens, 0)

const pipelineFor = (fetched: number) => [
  'EMBED QUERY',
  'SEARCH STORE',
  'RANK BY DISTANCE',
  `TAKE TOP-${fetched}`,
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
  score: string
  /** Degrees clockwise from due east, as seen from the query. */
  bearing: number
  labelAt: keyof typeof LABEL_AT
}

/** A document near enough to be fetched. */
interface NearDoc extends SurveyedDoc {
  id: string
  title: string
  tokens: number
  /** What the model has to go on when this is the last one fetched. */
  gist: string
}

// illustrative — design-reference values, not measured
const NEAR: ReadonlyArray<NearDoc> = [
  {
    id: 'doc-14',
    title: 'When a login expires',
    score: '0.91',
    tokens: 312,
    bearing: -62,
    labelAt: 'above',
    gist: 'One, and it misses: it is about logins expiring, but never says when.',
  },
  {
    id: 'doc-07',
    title: 'Session settings',
    score: '0.87',
    tokens: 540,
    bearing: 2,
    labelAt: 'right',
    gist: 'Two, and the second has the answer: after 30 minutes.',
  },
  {
    id: 'doc-22',
    title: 'Staying signed in',
    score: '0.84',
    tokens: 352,
    bearing: 58,
    labelAt: 'below',
    gist: 'Three, with the answer and a detail: any click starts the 30 minutes again.',
  },
  {
    id: 'doc-31',
    title: 'Password rules',
    score: '0.52',
    tokens: 410,
    bearing: -25,
    labelAt: 'above',
    gist: 'Four, and one can mislead: it says passwords expire after 90 days.',
  },
  {
    id: 'doc-09',
    title: 'Booking a room',
    score: '0.47',
    tokens: 286,
    bearing: 22,
    labelAt: 'below',
    gist: 'Five, and the last is about meeting rooms. It costs tokens and adds nothing.',
  },
]

// illustrative — design-reference values, not measured
const FAR: ReadonlyArray<SurveyedDoc> = [
  { score: '0.41', bearing: -9, labelAt: 'right' },
  { score: '0.33', bearing: 11, labelAt: 'above' },
]

const distanceOf = ({ score }: SurveyedDoc) => (1 - Number(score)) * DISTANCE_SCALE

// The plate says nearness is similarity, so each document sits exactly
// (1 − score) from the query, to scale (unit-tested). Only the bearing is free.
const survey = <T extends SurveyedDoc>(doc: T) => {
  const angle = (doc.bearing * Math.PI) / 180
  return {
    ...doc,
    x: QUERY.x + distanceOf(doc) * Math.cos(angle),
    y: QUERY.y + distanceOf(doc) * Math.sin(angle),
  }
}
/** Nearest first, so the first few are the ones fetched. */
const SURVEYED_DOCS = [...NEAR, ...FAR].map(survey)

/** A point on the survey, as percentages of the panel. */
const at = ({ x, y }: { x: number; y: number }) => ({
  left: `${(x / SURVEY.width) * 100}%`,
  top: `${(y / SURVEY.height) * 100}%`,
})

/**
 * The vector-space survey. The drawing scales as one piece; the HTML labels are
 * pinned to the same points in percentages, so they keep their size. A ring
 * reaches as far as the last document fetched.
 */
function VectorSpacePanel({
  fetched,
  onFetch,
}: {
  fetched: number
  onFetch: (count: number) => void
}) {
  return (
    <div className="flex flex-col rounded-[3px] border border-ink-nav/22 bg-linear-to-b from-panel/50 to-sheet/15">
      {/* The ring runs on to the edges of this box, however tall the panel beside it makes it. */}
      <div className="flex flex-1 items-center overflow-hidden">
        <div className="relative aspect-[8/5] w-full">
          <svg
            viewBox={`0 0 ${SURVEY.width} ${SURVEY.height}`}
            aria-hidden="true"
            className="absolute inset-0 h-full w-full overflow-visible"
          >
            <circle
              data-reach={fetched}
              cx={QUERY.x}
              cy={QUERY.y}
              r={distanceOf(NEAR[fetched - 1])}
              className="fill-gold/4 stroke-gold/35 transition-[r] duration-300 motion-reduce:transition-none"
            />
            {SURVEYED_DOCS.map((doc, i) => (
              <line
                key={doc.score}
                x1={QUERY.x}
                y1={QUERY.y}
                x2={doc.x}
                y2={doc.y}
                {...(i < fetched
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
            {SURVEYED_DOCS.map((doc, i) => (
              <circle
                key={doc.score}
                data-score={doc.score}
                cx={doc.x}
                cy={doc.y}
                {...(i < fetched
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
          {SURVEYED_DOCS.map((doc, i) => (
            <div
              key={doc.score}
              className={`absolute font-mono text-label whitespace-nowrap ${LABEL_AT[doc.labelAt]} ${
                i < fetched ? 'font-medium text-gold' : 'text-ink-faint'
              }`}
              style={at(doc)}
            >
              {'id' in doc ? `${doc.id} · ${doc.score}` : doc.score}
            </div>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-x-[20px] gap-y-[8px] border-t border-ink-nav/22 px-[14px] py-[12px] @2xl:flex-row @2xl:flex-wrap @2xl:items-center @2xl:justify-between">
        <p className="font-mono text-label tracking-[.06em] text-ink-faint @5xl:order-1">
          VECTOR STORE · 12,400 DOCS
        </p>
        <Dial
          label="FETCH NEAREST"
          name="How many of the nearest documents to fetch"
          value={fetched}
          display={`${fetched}`}
          valueText={`${fetched} of the nearest, ${commas(tokensOf(NEAR.slice(0, fetched)))} tokens`}
          min={1}
          max={NEAR.length}
          step={1}
          onChange={onFetch}
        />
        <Gist
          all={NEAR.map(({ gist }) => gist)}
          picked={fetched - 1}
          className="@2xl:order-1 @2xl:basis-full"
        />
      </div>
    </div>
  )
}

const HAUL_ROW =
  'grid grid-cols-[13px_minmax(0,1fr)_auto] items-baseline gap-x-[12px] border-t border-ink-nav/18 py-[9px]'

/** One thing a route can bring in. It is dim until it is in the window. */
function HaulItem({ name, note, tokens, inside }: Haul & { inside: boolean }) {
  return (
    <>
      <span>
        <span
          className={`block font-display text-[17px] leading-[1.35] font-medium ${
            inside ? 'text-ink-bright' : 'text-ink-muted'
          }`}
        >
          {name}
        </span>{' '}
        <span className="block font-mono text-label text-ink-muted">{note}</span>
      </span>{' '}
      <span
        className={`font-mono text-label font-medium ${inside ? 'text-blue' : 'text-ink-muted'}`}
      >
        {tokens > 0 && `${tokens} TOK`}
      </span>
    </>
  )
}

/** What a route brought into the window, item by item, with the total so far. */
function HaulPanel({
  caption,
  total,
  inside,
  children,
}: {
  caption: string
  total: string
  inside: ReadonlyArray<{ tokens: number }>
  children: ReactNode
}) {
  return (
    <PlatePanel caption={caption} className="flex flex-col">
      {children}
      <div className="mt-auto flex flex-wrap items-baseline justify-between gap-x-[12px] border-t border-ink-nav/18 pt-[14px]">
        <span className="font-mono text-label font-medium tracking-[.1em] text-gold">{total}</span>
        <span className="font-display text-[20px] font-medium text-gold">
          {commas(tokensOf(inside))} TOK
        </span>
      </div>
    </PlatePanel>
  )
}

function FetchedPanel({ fetched }: { fetched: number }) {
  return (
    <HaulPanel
      caption="RETRIEVED → CONTEXT"
      total={`${fetched} FETCHED`}
      inside={NEAR.slice(0, fetched)}
    >
      <ol>
        {NEAR.map(({ id, title, score, tokens }, i) => (
          <li key={id} className={HAUL_ROW}>
            <span
              aria-hidden="true"
              className={`h-[11px] w-[11px] rounded-full ${
                i < fetched ? 'bg-gold' : 'border-[1.5px] border-ink-dim'
              }`}
            />
            <HaulItem name={title} note={`${id} · ${score}`} tokens={tokens} inside={i < fetched} />
          </li>
        ))}
      </ol>
    </HaulPanel>
  )
}

const LOOK_ROUTES: ReadonlyArray<Route> = [
  { from: 'ask', to: 'search' },
  { from: 'search', to: 'open' },
  { from: 'open', to: 'search', kind: 'return' },
  { from: 'open', to: 'answer' },
]

interface Look extends Haul {
  /** The way there from the step before. */
  leg: Leg
}

// illustrative — a made-up project, not measured
const LOOKS: ReadonlyArray<Look> = [
  {
    name: 'Search “expire”',
    note: '9 matches in 4 files',
    tokens: 140,
    leg: { from: 'ask', to: 'search' },
  },
  {
    name: 'Open session.ts',
    note: 'points to SESSION_TTL',
    tokens: 620,
    leg: { from: 'search', to: 'open' },
  },
  {
    name: 'Search “SESSION_TTL”',
    note: '1 match, in config.ts',
    tokens: 40,
    leg: { from: 'open', to: 'search' },
  },
  {
    name: 'Open config.ts',
    note: 'SESSION_TTL = 30 * 60',
    tokens: 380,
    leg: { from: 'search', to: 'open' },
  },
  {
    name: 'Answer',
    note: 'enough to go on, so it stops',
    tokens: 0,
    leg: { from: 'open', to: 'answer' },
  },
]
const LOOK_TRAILS = LOOKS.map(({ leg }) => [leg])

const CONTROL_EVENT: AnalyticsEvent = 'cta-plate-control'

/** The second route as radio buttons: pick a step, and the ones after it have not happened yet. */
function LooksPanel({ step, onPick }: { step: number; onPick: (step: number) => void }) {
  const name = useId()
  const inside = LOOKS.slice(0, step + 1)
  const looks = inside.filter(({ tokens }) => tokens > 0).length
  return (
    <HaulPanel
      caption="LOOKS → CONTEXT"
      total={`${looks} ${looks === 1 ? 'LOOK' : 'LOOKS'}`}
      inside={inside}
    >
      <div role="radiogroup" aria-label="Step through the search">
        {LOOKS.map((look, i) => (
          <label
            key={look.name}
            className={`${HAUL_ROW} relative isolate cursor-pointer before:absolute before:-inset-x-[8px] before:inset-y-0 before:-z-10 hover:before:bg-gold/5 has-checked:before:bg-gold/10 has-focus-visible:before:outline-2 has-focus-visible:before:outline-gold`}
          >
            <input
              type="radio"
              name={name}
              value={i}
              checked={i === step}
              onChange={() => onPick(i)}
              className="peer sr-only"
              data-umami-event={CONTROL_EVENT}
              data-umami-event-mode={`look ${i + 1}`}
            />
            <span
              aria-hidden="true"
              className="h-[13px] w-[13px] rounded-full border-[1.5px] border-gold peer-checked:bg-gold"
            />
            <HaulItem {...look} inside={i <= step} />
          </label>
        ))}
      </div>
    </HaulPanel>
  )
}

/** One stop on the second route. */
function Stop({
  id,
  label,
  now,
  place,
  children,
}: {
  id: string
  label: string
  /** Where the search is now. */
  now: string
  /** Its cell in the diagram's grid. */
  place: string
  children: ReactNode
}) {
  const lit = id === now
  return (
    <div
      data-station={id}
      aria-current={lit ? 'step' : undefined}
      className={`rounded-[3px] border px-[16px] py-[14px] ${stationLook(lit)} ${place}`}
    >
      <div className="font-mono text-label font-medium tracking-[.12em] text-gold">{label}</div>
      <div className="mt-[4px] font-body text-note text-ink-body">{children}</div>
    </div>
  )
}

/** Search as you go: round the four corners where there is room, and down the page where there isn't. */
function LooksDiagram({ step }: { step: number }) {
  const now = LOOKS[step].leg.to
  return (
    <div className="flex items-center rounded-[3px] border border-ink-nav/22 bg-linear-to-b from-panel/50 to-sheet/15 px-[16px] py-[20px] @2xl:px-[28px]">
      <RouteDiagram
        routes={LOOK_ROUTES}
        trail={LOOK_TRAILS[step]}
        className="grid w-full items-center gap-y-[44px] @2xl:gap-x-[64px] @2xl:gap-y-[64px] @2xl:[grid-template-areas:'ask_search'_'answer_open'] @3xl:gap-y-[44px] @3xl:[grid-template-areas:'ask'_'search'_'open'_'answer'] @5xl:gap-y-[64px] @5xl:[grid-template-areas:'ask_search'_'answer_open']"
      >
        <Stop id="ask" label="ASK" now={now} place="@2xl:[grid-area:ask]">
          “When does a login expire?”
        </Stop>
        <Stop id="search" label="SEARCH" now={now} place="@2xl:[grid-area:search]">
          for a word, a name or a path
        </Stop>
        <Stop id="open" label="OPEN" now={now} place="@2xl:[grid-area:open]">
          whatever looks right, and read it
          <span className="block text-blue">Not enough yet? Search again.</span>
        </Stop>
        <Stop id="answer" label="ANSWER" now={now} place="@2xl:[grid-area:answer]">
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
  'grid gap-[20px] @3xl:grid-cols-[minmax(0,1fr)_290px] @5xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] @5xl:gap-[28px]'

export function PlateIII() {
  const [fetched, setFetched] = useState(3)
  // It starts at the end of the search, with everything it found in the window.
  const [step, setStep] = useState(LOOKS.length - 1)
  const pipeline = pipelineFor(fetched)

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
          Every document is turned into a point ahead of time. A question, such as “When does a
          login expire?”, becomes a point too, and the nearest documents are fetched: the closer the
          point, the closer the meaning.
        </RouteHeading>
        <div className={ROUTE_GRID}>
          <VectorSpacePanel fetched={fetched} onFetch={setFetched} />
          <FetchedPanel fetched={fetched} />
        </div>
        <ol className="flex flex-col gap-x-[14px] gap-y-[8px] font-mono text-label font-medium @2xl:flex-row @2xl:flex-wrap @2xl:items-center">
          {pipeline.map((stage, i) => (
            <li key={i} className="flex items-center gap-x-[14px]">
              {i > 0 && (
                <span aria-hidden="true" className="hidden text-gold @2xl:inline">
                  →
                </span>
              )}
              <span className={i === pipeline.length - 1 ? 'text-gold' : 'text-ink-bright'}>
                <span className="text-gold">{`0${i + 1}`}</span> {stage}
              </span>
            </li>
          ))}
        </ol>
      </div>

      <div className="flex flex-col gap-[18px] border-t border-gold/30 pt-[24px]">
        <RouteHeading caption="ROUTE TWO · SEARCH AS YOU GO">
          Nothing is prepared. An agent searches, opens what looks right, and lets each thing it
          reads decide the next look. This is often called agentic search. Pick a step to go back to
          it.
        </RouteHeading>
        <div className={ROUTE_GRID}>
          <LooksDiagram step={step} />
          <LooksPanel step={step} onPick={setStep} />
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
