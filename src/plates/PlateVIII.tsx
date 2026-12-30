import { Fragment, useId, useState } from 'react'
import {
  PlateSheet,
  PlateTitleRow,
  PlateLede,
  PlateCaption,
  PlateFooter,
} from '@/components/PlateSheet'
import type { Route } from '@/components/plotRoutes'
import { RouteDiagram } from '@/components/RouteDiagram'
import { RouteLink } from '@/components/RouteLink'
import { Reviewed, Sounding } from '@/components/Sounding'
import type { AnalyticsEvent } from '@/analytics/events'

/**
 * Plate VIII — The Five Crossings (Workflow patterns).
 *
 * One job, a harbor guide going from English into French, by each of the five
 * common routes. Picking a crossing swaps the drawing and sends a light over
 * it: leg after leg where calls wait for each other, side by side where they
 * don't, and back again where a review sends the work round.
 */

interface Stop {
  id: string
  name: string
  /** What does the work here: a model call, or ordinary code. */
  by: 'model' | 'code'
  /** An `idle` lane is not taken this time; a `sent` worker is called up as the job needs it. */
  state?: 'idle' | 'sent'
}

/** From shore to shore. Stops that share a column work at the same time. */
type Columns = ReadonlyArray<ReadonlyArray<Stop>>

interface Crossing {
  name: string
  when: string
  columns: Columns
  routes: ReadonlyArray<Route>
  /** The words on a pair of legs that trade work back and forth. */
  trade?: readonly [out: string, back: string]
  happens: string
  calls: string
  watch: string
  inClaudeCode: string
}

/** Every stop leads to every stop in the next column, and the light keeps pace with the columns. */
function straightAcross(columns: Columns): ReadonlyArray<Route> {
  const stages: ReadonlyArray<ReadonlyArray<Pick<Stop, 'id' | 'state'>>> = [
    [{ id: 'english' }],
    ...columns,
    [{ id: 'french' }],
  ]
  return stages
    .slice(1)
    .flatMap((stage, beat) =>
      stages[beat].flatMap((from) =>
        stage.map(
          (to): Route =>
            from.state === 'idle' || to.state === 'idle'
              ? { from: from.id, to: to.id, kind: 'idle' }
              : { from: from.id, to: to.id, beats: [beat] },
        ),
      ),
    )
}

const CHAIN: Columns = [
  [{ id: 'translate', name: 'Translate', by: 'model' }],
  [{ id: 'check', name: 'Check the figures', by: 'code' }],
  [{ id: 'smooth', name: 'Smooth it', by: 'model' }],
]

const ROUTING: Columns = [
  [{ id: 'sort', name: 'Sort the page', by: 'model' }],
  [
    { id: 'safety', name: 'Safety', by: 'model', state: 'idle' },
    { id: 'tables', name: 'Tables', by: 'model' },
    { id: 'stories', name: 'Stories', by: 'model', state: 'idle' },
  ],
]

const PARALLEL: Columns = [
  [{ id: 'split', name: 'Split it', by: 'code' }],
  [
    { id: 'part-1', name: 'Part 1', by: 'model' },
    { id: 'part-2', name: 'Part 2', by: 'model' },
    { id: 'part-3', name: 'Part 3', by: 'model' },
  ],
  [{ id: 'join', name: 'Join it up', by: 'code' }],
]

const ORCHESTRA: Columns = [
  [{ id: 'plan', name: 'Lead plans', by: 'model' }],
  [
    { id: 'text', name: 'Text', by: 'model', state: 'sent' },
    { id: 'tables', name: 'Tables', by: 'model', state: 'sent' },
    { id: 'maps', name: 'Maps', by: 'model', state: 'sent' },
  ],
  [{ id: 'combine', name: 'Lead combines', by: 'model' }],
]

const REVIEW: Columns = [
  [{ id: 'write', name: 'Translate', by: 'model' }],
  [{ id: 'review', name: 'Review', by: 'model' }],
]

// illustrative — a made-up guide; the counts are what each drawing shows
const CROSSINGS: ReadonlyArray<Crossing> = [
  {
    name: 'Prompt chaining',
    when: 'When the steps are always the same.',
    columns: CHAIN,
    routes: straightAcross(CHAIN),
    happens:
      'One call translates the page. Code checks that every figure came through. If they all did, a second call smooths the French.',
    calls: '2 calls, one after the other',
    watch:
      'Each step trusts the one before. With no check in between, a slip in the first call gets polished by the last.',
    inClaudeCode:
      'A script that runs claude\u00A0-p once for each step, with your own check in between.',
  },
  {
    name: 'Routing',
    when: 'When inputs come in kinds that need different handling.',
    columns: ROUTING,
    routes: straightAcross(ROUTING),
    happens:
      'One call reads the page and sorts it. This one is a tide table, so it goes to the prompt written for tables. Safety notices and stories have prompts of their own.',
    calls: '2 calls, one after the other',
    watch:
      'A page sorted wrong gets the wrong prompt, and nothing later on will notice. Test the sorting by itself.',
    inClaudeCode:
      'Every subagent has a description of the jobs it is for. Claude reads them to decide which one to send.',
  },
  {
    name: 'Parallelization',
    when: 'When the parts don’t need each other, or you want more than one opinion.',
    columns: PARALLEL,
    routes: straightAcross(PARALLEL),
    happens:
      'Code splits the guide into chapters. Three calls translate them at the same time, and code puts them back in order.',
    calls: '3 calls, in about the time of 1',
    watch:
      'The three can’t see each other, so one word may be translated three ways. Give them all the same word list first.',
    inClaudeCode:
      'One session for each part, each in its own copy of the project, so their edits can’t collide.',
  },
  {
    name: 'Orchestrator-workers',
    when: 'When you can’t tell what the parts are until you see the job.',
    columns: ORCHESTRA,
    routes: straightAcross(ORCHESTRA),
    happens:
      'A lead reads this guide and finds text, tables and maps, so it sends out three workers. Then it makes their work agree. Another guide might need two workers, or nine.',
    calls: '5 calls, in about the time of 3',
    watch: 'You don’t know the bill in advance. Cap how many workers the lead may send.',
    inClaudeCode:
      '/batch studies a big change, splits it into 5 to 30 units, and sends a subagent to do each one.',
  },
  {
    name: 'Evaluator-optimizer',
    when: 'When you can say what good looks like, and feedback makes it better.',
    columns: REVIEW,
    routes: [
      { from: 'english', to: 'write', beats: [0] },
      { from: 'write', to: 'review', beats: [1, 3] },
      { from: 'review', to: 'write', kind: 'return', beats: [2] },
      { from: 'review', to: 'french', beats: [4] },
    ],
    trade: ['DRAFT', 'NOTES'],
    happens:
      'One call translates and another reviews. The notes go back for another draft, until the review passes it or three rounds are up.',
    calls: '2 calls a round, 6 at most',
    watch:
      'A reviewer told to find something always will. Say what passing looks like, and set a limit on the rounds.',
    inClaudeCode:
      'One session writes the code. A second, which didn’t watch it being written, reviews it.',
  },
]

const SHAPE = { width: 72, height: 30, lane: 10 }

interface ShapeProps {
  crossing: Crossing
  className: string
}

/** The crossing in miniature, from the same stops and routes as the full drawing. */
function Shape({ crossing: { columns, routes }, className }: ShapeProps) {
  const middle = SHAPE.height / 2
  const step = SHAPE.width / (columns.length + 1)
  const at = new Map<string, readonly [x: number, y: number]>([
    ['english', [0, middle]],
    ['french', [SHAPE.width, middle]],
  ])
  columns.forEach((stops, column) =>
    stops.forEach(({ id }, lane) =>
      at.set(id, [step * (column + 1), middle + SHAPE.lane * (lane - (stops.length - 1) / 2)]),
    ),
  )

  const legs = ({ from, to }: Route) => {
    const [x1, y1] = at.get(from) ?? [0, 0]
    const [x2, y2] = at.get(to) ?? [0, 0]
    const isTrade = routes.some((route) => route.from === to && route.to === from)
    const bow = isTrade ? 2 * SHAPE.lane * Math.sign(x1 - x2) : 0
    return `M${x1},${y1} Q${(x1 + x2) / 2},${(y1 + y2) / 2 + bow} ${x2},${y2}`
  }

  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${SHAPE.width} ${SHAPE.height}`}
      strokeWidth="1.5"
      className={`fill-none ${className}`}
      style={{ width: SHAPE.width, height: SHAPE.height }}
    >
      {(
        [
          ['idle', 'stroke-ink-dim'],
          ['return', 'stroke-blue'],
          [undefined, 'stroke-gold'],
        ] as const
      ).map(([kind, stroke]) => {
        const drawn = routes.filter((route) => route.kind === kind)
        return (
          drawn.length > 0 && <path key={stroke} d={drawn.map(legs).join(' ')} className={stroke} />
        )
      })}
      {columns.flat().map(({ id, by, state }) => {
        const [cx, cy] = at.get(id) ?? [0, 0]
        const stroke = state === 'idle' ? 'stroke-ink-dim' : 'stroke-gold'
        return by === 'model' ? (
          <circle key={id} cx={cx} cy={cy} r="3.5" className={`fill-sheet ${stroke}`} />
        ) : (
          <path
            key={id}
            d={`M${cx - 4.5},${cy} l4.5,-4.5 l4.5,4.5 l-4.5,4.5 z`}
            className={`fill-sheet ${stroke}`}
          />
        )
      })}
    </svg>
  )
}

const CONTROL_EVENT: AnalyticsEvent = 'cta-plate-control'

interface PickerProps {
  picked: number
  onPick: (index: number) => void
}

/**
 * Five radio buttons, each with its shape and when it fits. On a phone only the
 * picked one says when, so the drawing stays close to the reader's thumb. It holds
 * room for the longest, so picking never moves the page.
 */
function Picker({ picked, onPick }: PickerProps) {
  const name = useId()
  return (
    <div>
      <PlateCaption className="mb-[10px]">PICK A CROSSING</PlateCaption>
      <div
        role="radiogroup"
        aria-label="Pick a crossing"
        className="grid gap-[6px] @5xl:grid-cols-5 @5xl:gap-[10px]"
      >
        {CROSSINGS.map((crossing, i) => (
          <label
            key={crossing.name}
            className="group grid min-h-[44px] cursor-pointer grid-cols-[13px_minmax(0,1fr)_72px] content-center items-center gap-x-[12px] gap-y-[2px] rounded-[3px] border border-gold/22 px-[12px] py-[6px] hover:bg-gold/5 has-checked:border-gold has-checked:bg-gold/10 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-gold @2xl:grid-cols-[13px_72px_178px_minmax(0,1fr)] @2xl:gap-x-[16px] @5xl:grid-cols-[minmax(0,1fr)_13px] @5xl:content-start @5xl:gap-y-[8px] @5xl:p-[14px]"
          >
            <input
              type="radio"
              name={name}
              value={i}
              checked={i === picked}
              onChange={() => onPick(i)}
              className="peer sr-only"
              data-umami-event={CONTROL_EVENT}
              data-umami-event-mode={crossing.name}
            />
            <span
              aria-hidden="true"
              className="h-[13px] w-[13px] rounded-full border-[1.5px] border-gold peer-checked:bg-gold @5xl:col-start-2 @5xl:row-start-1 @5xl:self-start"
            />
            <span className="col-start-2 row-start-1 font-display text-[17px] leading-[1.3] font-medium text-ink-bright @2xl:col-start-3 @5xl:col-span-2 @5xl:col-start-1 @5xl:row-start-2">
              {crossing.name}
            </span>
            <Shape
              crossing={crossing}
              className="col-start-3 row-start-1 @2xl:col-start-2 @5xl:col-start-1"
            />
            <span className="col-span-2 col-start-2 row-start-2 hidden font-body text-note text-ink-body group-has-checked:grid @2xl:col-span-1 @2xl:col-start-4 @2xl:row-start-1 @2xl:block @5xl:col-span-2 @5xl:col-start-1 @5xl:row-start-3">
              <span className="col-start-1 row-start-1">{crossing.when}</span>
              {i === picked &&
                CROSSINGS.filter((other) => other !== crossing).map(({ when }) => (
                  <span
                    key={when}
                    aria-hidden="true"
                    className="invisible col-start-1 row-start-1 @2xl:hidden"
                  >
                    {when}
                  </span>
                ))}
            </span>
          </label>
        ))}
      </div>
    </div>
  )
}

/** Land: the guide in one language, at the edge of the water. */
const SHORES = {
  english: {
    language: 'ENGLISH',
    title: 'The harbor guide',
    lang: undefined,
    coast: 'border-b @2xl:border-r @2xl:border-b-0',
    waterlines:
      'inset-x-0 top-full h-[20px] [--offshore:180deg] @2xl:inset-x-auto @2xl:inset-y-0 @2xl:left-full @2xl:h-auto @2xl:w-[20px] @2xl:[--offshore:90deg]',
  },
  french: {
    language: 'FRENCH',
    title: 'Le guide du port',
    lang: 'fr',
    coast: 'border-t @2xl:border-t-0 @2xl:border-l',
    waterlines:
      'inset-x-0 bottom-full h-[20px] [--offshore:0deg] @2xl:inset-x-auto @2xl:inset-y-0 @2xl:right-full @2xl:h-auto @2xl:w-[20px] @2xl:[--offshore:270deg]',
  },
} as const

function Shore({ id }: { id: keyof typeof SHORES }) {
  const { language, title, lang, coast, waterlines } = SHORES[id]
  return (
    <div
      data-station={id}
      className={`relative flex flex-wrap items-baseline justify-center gap-x-[12px] self-stretch border-gold bg-sheet px-[12px] py-[9px] text-center @2xl:w-[78px] @2xl:flex-none @2xl:flex-col @2xl:items-center @2xl:gap-y-[4px] @3xl:w-[96px] @5xl:w-[124px] ${coast}`}
    >
      <span aria-hidden="true" className={`waterlines absolute -z-10 ${waterlines}`} />
      <span className="font-mono text-label font-medium tracking-[.1em] text-gold">{language}</span>
      <span lang={lang} className="font-display text-[16px] leading-[1.3] text-ink-bright italic">
        {title}
      </span>
    </div>
  )
}

const FRAMES = {
  taken: 'border-gold/45 text-ink-bright',
  idle: 'border-ink-nav/22 text-ink-muted',
  sent: 'border-dashed border-gold/70 text-ink-bright',
}

function StopCard({ stop: { id, name, by, state } }: { stop: Stop }) {
  return (
    <div
      data-station={id}
      className={`flex-1 rounded-[3px] border bg-card px-[4px] py-[9px] text-center @2xl:flex-none @2xl:px-[8px] @2xl:py-[11px] ${FRAMES[state ?? 'taken']}`}
    >
      <p className="flex items-center justify-center gap-x-[7px] font-mono text-label tracking-[.06em] text-ink-muted">
        <span
          aria-hidden="true"
          className={`h-[9px] w-[9px] flex-none border-[1.5px] ${by === 'model' ? 'rounded-full' : 'rotate-45'} ${state === 'idle' ? 'border-ink-dim' : 'border-gold'}`}
        />
        {by === 'model' ? 'MODEL' : 'CODE'}
      </p>
      <p className="mt-[2px] font-display text-[17px] leading-[1.3] font-medium">{name}</p>
    </div>
  )
}

/** The water between two shores, and one way over it. */
function Chart({ crossing, lap }: { crossing: Crossing; lap: number }) {
  return (
    <RouteDiagram
      routes={crossing.routes}
      lap={lap}
      className="flex flex-col justify-between gap-y-[30px] rounded-[3px] border border-gold/30 bg-blue/10 @2xl:flex-row"
    >
      <Shore id="english" />
      {crossing.columns.map((stops, i) => (
        <Fragment key={i}>
          {i > 0 && crossing.trade && (
            <div className="flex items-center justify-center gap-[34px] font-mono text-label tracking-[.1em] text-ink-muted @2xl:flex-col">
              {crossing.trade.map((word) => (
                <span key={word}>{word}</span>
              ))}
            </div>
          )}
          <div className="flex justify-center gap-[10px] px-[14px] @2xl:w-[108px] @2xl:flex-none @2xl:flex-col @2xl:gap-[14px] @2xl:px-0 @2xl:py-[22px] @3xl:w-[124px] @5xl:w-[168px]">
            {stops.map((stop) => (
              <StopCard key={stop.id} stop={stop} />
            ))}
          </div>
        </Fragment>
      ))}
      <Shore id="french" />
    </RouteDiagram>
  )
}

function Notes({ crossing }: { crossing: Crossing }) {
  const text = 'font-body text-note text-ink-body'
  return (
    <div className="grid content-start gap-x-[32px] gap-y-[16px] @2xl:grid-cols-2 @5xl:grid-cols-3">
      <div className="@2xl:col-span-2 @5xl:col-span-1">
        <PlateCaption className="mb-[6px]">WHAT HAPPENS</PlateCaption>
        <p className={text}>{crossing.happens}</p>
        <p className="mt-[8px] font-mono text-label font-medium tracking-[.06em] text-ink-bright uppercase">
          {crossing.calls}
        </p>
      </div>
      <div>
        <PlateCaption className="mb-[6px]">WATCH FOR</PlateCaption>
        <p className={text}>{crossing.watch}</p>
      </div>
      <div>
        <PlateCaption className="mb-[6px]">IN CLAUDE CODE</PlateCaption>
        <p className={text}>{crossing.inClaudeCode}</p>
      </div>
    </div>
  )
}

/** The sounding's worked example: a chain whose first call drops a figure. */
const CAUGHT = [
  { step: 'THE PAGE', text: 'Depth at the quay is 4.2 m. High water at 06:10 and 18:35.' },
  {
    step: 'TRANSLATE',
    text: 'La profondeur au quai est de 4,2 m. Pleine mer à 06:10.',
    french: true,
  },
  { step: 'CHECK', text: 'Two figures out of three. 18:35 is missing, so the page goes back.' },
  {
    step: 'TRANSLATE',
    text: 'La profondeur au quai est de 4,2 m. Pleine mer à 06:10 et à 18:35.',
    french: true,
  },
  { step: 'CHECK', text: 'Three out of three. On to the next call.' },
  {
    step: 'SMOOTH',
    text: 'Au quai, la profondeur est de 4,2 m. La mer est pleine à 06:10 et à 18:35.',
    french: true,
  },
]

export function PlateVIII() {
  const [picked, setPicked] = useState(0)
  const [laps, setLaps] = useState(0)

  const pick = (index: number) => {
    setPicked(index)
    setLaps((n) => n + 1)
  }

  return (
    <PlateSheet label="Plate VIII — Workflows">
      <PlateTitleRow no="PLATE VIII" title="The Five Crossings" subject="SUBJECT · WORKFLOWS" />
      <PlateLede>
        A workflow is a set of model calls that code joins up, along a route you chart in advance.
        Five shapes come up again and again. Here is each of them doing the same job: taking a
        harbor guide from English into French.
      </PlateLede>

      <Picker picked={picked} onPick={pick} />

      {/* All five share one cell, as tall as the tallest, so picking never moves the page. */}
      <div className="grid grid-rows-[1fr_auto] gap-y-[20px]">
        {CROSSINGS.map((crossing, i) => (
          <div
            key={crossing.name}
            className={`col-start-1 row-span-2 row-start-1 grid grid-rows-subgrid ${i === picked ? '' : 'invisible'}`}
          >
            <Chart crossing={crossing} lap={i === picked ? laps : 0} />
            <Notes crossing={crossing} />
          </div>
        ))}
      </div>

      <div className="grid gap-x-[32px] gap-y-[20px] border-t border-gold/30 pt-[22px] font-body text-note text-ink-body @2xl:grid-cols-2 @5xl:grid-cols-4">
        <div>
          <PlateCaption className="mb-[7px]">ONE CALL FIRST</PlateCaption>
          One good prompt, with the right pages and a few examples in it, is often enough. Add a
          crossing only when you can show that the work gets better.
        </div>
        <div>
          <PlateCaption className="mb-[7px]">MIX THEM</PlateCaption>
          The five are building blocks. One lane of a routed crossing can be a chain, and any of
          them can end with a review.
        </div>
        <div>
          <PlateCaption className="mb-[7px]">NO CHART? SEND AN AGENT</PlateCaption>
          On all five you fix the route, and the models work along it. When you can’t say which
          steps a job needs, send an agent, which picks each one as it goes:{' '}
          <RouteLink
            to="plate-v"
            className="text-ink-bright underline decoration-gold/60 underline-offset-[4px]"
          >
            Plate V
          </RouteLink>
          .
        </div>
        <div>
          <PlateCaption className="mb-[7px]">OTHER NAMES</PlateCaption>
          Google’s guide calls a chain sequential, parallel lanes concurrent, a lead with workers a
          coordinator, and a review loop generator and critic. The shapes are much the same.
        </div>
      </div>

      <Sounding
        plate="plate-viii"
        teaser="What a check between two calls catches, and how to tell if the extra calls are worth it."
        example={{
          title: 'A check between two calls',
          body: (
            <>
              <p>
                This page of the guide has three figures on it. Here is the chain when its first
                call drops one:
              </p>
              <dl className="divide-y divide-ink-nav/18 border-y border-ink-nav/18">
                {CAUGHT.map(({ step, text, french = false }, i) => (
                  <div
                    key={i}
                    className="grid gap-x-[24px] py-[9px] @2xl:grid-cols-[120px_minmax(0,1fr)]"
                  >
                    <dt className="pt-[2px] font-mono text-label font-medium tracking-[.08em] text-ink-muted">
                      {step}
                    </dt>
                    <dd
                      lang={french ? 'fr' : undefined}
                      className={french ? 'text-ink-bright italic' : ''}
                    >
                      {text}
                    </dd>
                  </div>
                ))}
              </dl>
              <p>
                With no check, the last call would have made a wrong page read beautifully. The
                check needs no model: a few lines of code count the figures, the same way every
                time, and know that French writes 4.2 as 4,2.
              </p>
            </>
          ),
        }}
        tradeOff={{
          title: 'More calls, for better work',
          body: (
            <>
              <p>
                Every crossing here makes more calls than asking once, so it costs more, and most of
                them take longer. Each extra call has to buy something: a slip caught, a prompt that
                suits the page, a second opinion.
              </p>
              <p>
                To see whether it does, take a handful of pages and run them both ways, once with a
                single good prompt and once with the crossing. If you can’t tell the results apart,
                keep the single call.
              </p>
            </>
          ),
        }}
        figures="The guide, its pages and the number of calls in each drawing are made up. The 5 to 30 units that /batch makes come from the Claude Code docs."
      />

      <PlateFooter left={<Reviewed plate="plate-viii" />} right="ONE JOB, FIVE WAYS ACROSS" />
    </PlateSheet>
  )
}
