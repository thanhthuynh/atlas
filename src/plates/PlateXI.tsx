import { useState, type ReactNode } from 'react'
import {
  PlateSheet,
  PlateTitleRow,
  PlateLede,
  PlateCaption,
  PlateFooter,
} from '@/components/PlateSheet'
import { ChipGroup, ControlStrip } from '@/components/controls'
import type { Route } from '@/components/plotRoutes'
import { RouteDiagram } from '@/components/RouteDiagram'
import { RouteLink } from '@/components/RouteLink'
import { ScaleBars } from '@/components/ScaleBars'
import { Reviewed, Sounding } from '@/components/Sounding'
import type { AnalyticsEvent } from '@/analytics/events'
import { commas } from '@/plates/format'
import type { SectionId } from '@/plates/plates.config'

/**
 * Plate XI — The Fleet (Orchestration).
 *
 * One question that is too big for one agent. The model writes its plan down as
 * a script. The script sends an agent to every page of an app, sends more to
 * try to prove each finding wrong, and hands back one report. The reader picks
 * how many checkers a finding gets, and sees what then reaches the report.
 * Below: what a script puts right, and who holds the plan in four ways of
 * working.
 */

/** Pages in the app: one agent each. */
const PAGES = 48

interface Finding {
  page: string
  /** What is really there. The reader is told, and the agents have to work it out. */
  hole: boolean
  /** Whether each checker in turn lets the finding stand. */
  votes: readonly [boolean, boolean, boolean]
}

// illustrative — a made-up app; the votes and sizes are fixed, not measured
const FINDINGS: ReadonlyArray<Finding> = [
  { page: '/billing', hole: true, votes: [true, true, true] },
  { page: '/exports', hole: true, votes: [false, true, true] },
  { page: '/refunds', hole: true, votes: [true, true, true] },
  { page: '/members', hole: true, votes: [true, false, true] },
  { page: '/orders', hole: true, votes: [true, true, true] },
  { page: '/login', hole: false, votes: [false, false, false] },
  { page: '/signup', hole: false, votes: [false, false, false] },
  { page: '/reset', hole: false, votes: [true, false, false] },
  { page: '/help', hole: false, votes: [false, false, false] },
  { page: '/about', hole: false, votes: [true, false, false] },
  { page: '/pricing', hole: false, votes: [false, false, false] },
  { page: '/blog', hole: false, votes: [false, false, false] },
  { page: '/terms', hole: false, votes: [false, false, false] },
  { page: '/status', hole: false, votes: [true, true, false] },
]

/** The ships of the search that come back with a finding, by place in the fleet. */
const FLAGGED = new Set([1, 6, 9, 15, 16, 20, 23, 25, 30, 34, 36, 41, 42, 47])

/** Tokens: what an agent uses, and what it hands back. */
const PER_AGENT = 15_000
const PER_SEARCH = 400
const PER_VERDICT = 300

/** A tie strikes nothing out: with no votes cast, every finding stands. */
const stands = ({ votes }: Finding, checkers: number) =>
  2 * votes.slice(0, checkers).filter(Boolean).length >= checkers

/** What the run comes to when every finding gets so many checkers. */
function run(checkers: number) {
  const kept = FINDINGS.filter((finding) => stands(finding, checkers))
  const holes = kept.filter(({ hole }) => hole).length
  const checks = FINDINGS.length * checkers
  // One more to list the pages, and one to write the report.
  const agents = 1 + PAGES + checks + 1
  return {
    kept: kept.length,
    holes,
    alarms: kept.length - holes,
    checks,
    agents,
    tokens: agents * PER_AGENT,
    /** What waits in the script, against what reaches the model. */
    held: PAGES * PER_SEARCH + checks * PER_VERDICT,
    window: 1400 + 100 * kept.length,
  }
}

interface Choice {
  checkers: number
  label: string
  /** Line 3 of the script, in code and in words. */
  code: string
  says: string
  gist: string
}

const CHOICES: ReadonlyArray<Choice> = [
  {
    checkers: 0,
    label: 'NONE',
    code: 'kept = found',
    says: 'Nobody checks. Every finding goes through.',
    gist: 'Nobody checks. All 14 reach the report, and 9 of them are public on purpose.',
  },
  {
    checkers: 1,
    label: 'ONE',
    code: 'kept = pipeline(found, refute)',
    says: 'One agent for each finding tries to prove it wrong.',
    gist: 'One checker each. Six false alarms are struck out, and so is a real hole: /exports.',
  },
  {
    checkers: 3,
    label: 'THREE',
    code: 'kept = pipeline(found, vote)',
    says: 'Three agents for each finding try to prove it wrong. Two must agree to strike it out.',
    gist: 'Three checkers each. Every real hole stays in, and one false alarm still gets through.',
  },
]

/** One scale for every choice, so more checkers make a longer bar. */
const MOST_TOKENS = Math.max(...CHOICES.map(({ checkers }) => run(checkers).tokens))

const ROUTES: ReadonlyArray<Route> = [
  { from: 'question', to: 'script' },
  { from: 'script', to: 'search' },
  { from: 'search', to: 'script', kind: 'return' },
  { from: 'script', to: 'check' },
  { from: 'check', to: 'script', kind: 'return' },
  { from: 'script', to: 'report', kind: 'return' },
]

/** With nobody to check, line 3 sends no one out. */
const UNCHECKED: ReadonlyArray<Route> = [
  ...ROUTES.slice(0, 3),
  { from: 'script', to: 'check', kind: 'idle' },
  { from: 'check', to: 'script', kind: 'idle' },
  { from: 'script', to: 'report', kind: 'return', beats: [3] },
]

const CONTROL_EVENT: AnalyticsEvent = 'cta-plate-control'

/** The picked text. All of them share a cell, so picking never moves the page. */
function Swap({ texts, picked }: { texts: ReadonlyArray<string>; picked: number }) {
  return (
    <span className="grid *:col-start-1 *:row-start-1">
      {texts.map((text, i) => (
        <span key={text} className={i === picked ? '' : 'invisible'}>
          {text}
        </span>
      ))}
    </span>
  )
}

/** One ship is one agent. Gold says there is a hole, blue says all clear. */
function Ship({ alarm }: { alarm: boolean }) {
  return (
    <span
      className={`block h-[9px] w-[14px] [clip-path:polygon(0_0,58%_0,100%_50%,58%_100%,0_100%)] ${
        alarm ? 'bg-gold' : 'bg-blue/60'
      }`}
    />
  )
}

const CARD = 'rounded-[3px] border bg-card px-[14px] py-[14px]'
/** Narrower than the script on a phone, so its routes can pass at the sides. */
const PORT = `${CARD} mx-[14px] @2xl:mx-0`

type Run = ReturnType<typeof run>

/** What the report gets right and wrong. */
const tally = ({ holes, alarms }: Run) =>
  `${holes} are real. ${alarms} ${alarms === 1 ? 'is a false alarm' : 'are false alarms'}.`

/** What the model sees: its question, and at the end one report. */
function Window({ picked, result: { kept, window } }: { picked: number; result: Run }) {
  return (
    <div className="grid gap-y-[14px] rounded-[3px] border border-dashed border-ink-nav/45 p-[14px] @2xl:col-span-2 @2xl:grid-cols-2 @2xl:gap-x-[32px] @5xl:col-span-1 @5xl:row-span-2 @5xl:flex @5xl:flex-col @5xl:p-[12px]">
      <PlateCaption className="">THE MODEL’S WINDOW</PlateCaption>
      <div data-station="question" className={`${CARD} border-gold/45`}>
        <p className="font-display text-[19px] leading-[1.35] font-medium text-ink-bright">
          “Which of our 48 pages forget to ask who you are?”
        </p>
        <p className="mt-[8px] font-body text-note text-ink-body">
          The model writes a script, and starts it.
        </p>
      </div>
      <p className="px-[15px] font-body text-note text-ink-muted @2xl:col-start-2 @2xl:row-start-1 @2xl:px-0 @5xl:my-auto @5xl:px-[15px] @5xl:text-balance">
        Nothing else comes in.{' '}
        <span className="font-mono text-label tracking-[.06em] whitespace-nowrap @5xl:block">
          {commas(window)} TOKENS
        </span>
      </p>
      <div data-station="report" className={`${CARD} border-blue/60`}>
        <p className="font-display text-[19px] leading-[1.35] font-medium text-ink-bright">
          {kept} pages to fix
        </p>
        <p className="mt-[4px] font-body text-note text-ink-body">
          <Swap texts={CHOICES.map(({ checkers }) => tally(run(checkers)))} picked={picked} />
        </p>
      </div>
    </div>
  )
}

function Script({ picked, result }: { picked: number; result: Run }) {
  const lines: ReadonlyArray<{ code: ReactNode; says: ReactNode; holds: string }> = [
    {
      code: "pages = agent('list the pages')",
      says: 'One agent lists every page.',
      holds: `${PAGES} PAGES`,
    },
    {
      code: 'found = pipeline(pages, search)',
      says: 'An agent for each page looks for a hole.',
      holds: `${FINDINGS.length} FINDINGS`,
    },
    {
      code: <Swap texts={CHOICES.map(({ code }) => code)} picked={picked} />,
      says: <Swap texts={CHOICES.map(({ says }) => says)} picked={picked} />,
      holds: `${result.kept} KEPT`,
    },
    {
      code: 'return agent(report(kept))',
      says: 'One agent writes it up.',
      holds: '1 REPORT',
    },
  ]
  return (
    <div
      data-station="script"
      className={`${CARD} flex flex-col border-gold @2xl:col-span-2 @2xl:px-[20px] @5xl:col-span-1 @5xl:row-span-2 @5xl:px-[18px]`}
    >
      <PlateCaption className="mb-[2px]">THE SCRIPT, SHORTENED</PlateCaption>
      <ol className="flex flex-1 flex-col divide-y divide-ink-nav/18">
        {lines.map(({ code, says, holds }, i) => (
          <li
            key={holds.split(' ')[1]}
            className="grid flex-1 grid-cols-[14px_minmax(0,1fr)] content-center items-baseline gap-x-[12px] gap-y-[3px] py-[12px] @2xl:grid-cols-[14px_236px_minmax(0,1fr)_90px] @2xl:gap-x-[20px] @5xl:grid-cols-[14px_minmax(0,1fr)] @5xl:gap-x-[12px]"
          >
            <span className="font-mono text-label text-ink-muted">{i + 1}</span>
            <code className="pl-[2ch] indent-[-2ch] font-mono text-label font-medium text-ink-bright @2xl:whitespace-nowrap">
              {code}
            </code>
            <span className="col-start-2 font-body text-note text-ink-body @2xl:col-start-3 @5xl:col-start-2">
              {says}
            </span>
            <span className="col-start-2 font-mono text-label font-medium tracking-[.06em] text-gold @2xl:col-start-4 @2xl:text-right @5xl:col-start-2 @5xl:text-left">
              {holds}
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}

function Search() {
  return (
    <div data-station="search" className={`${PORT} border-gold/45`}>
      <PlateCaption className="mb-[10px]">LINE 2 SENDS {PAGES} AGENTS</PlateCaption>
      <div
        aria-hidden="true"
        className="grid grid-cols-12 gap-y-[9px] @2xl:grid-cols-8 @2xl:gap-y-[14px] @5xl:grid-cols-12 @5xl:gap-y-[9px]"
      >
        {Array.from({ length: PAGES }, (_, i) => (
          <Ship key={i} alarm={FLAGGED.has(i)} />
        ))}
      </div>
      <p className="mt-[10px] font-body text-note text-ink-body">
        Each reads the code of one page. {FINDINGS.length} come back with a finding.
      </p>
      <ul className="mt-[10px] flex flex-wrap gap-x-[18px] gap-y-[4px] font-mono text-label text-ink-muted">
        <li className="flex items-center gap-[8px]">
          <Ship alarm />
          says it’s a hole
        </li>
        <li className="flex items-center gap-[8px]">
          <Ship alarm={false} />
          all clear
        </li>
      </ul>
    </div>
  )
}

/** Findings of one kind, each with the ships that checked it. */
function Checked({ hole, checkers }: { hole: boolean; checkers: number }) {
  return (
    <div>
      <h4 className="mb-[6px] font-mono text-label tracking-[.06em] text-ink-muted">
        {hole ? 'REAL HOLES' : 'FALSE ALARMS'}
      </h4>
      <ul className="flex flex-col gap-[5px]">
        {FINDINGS.filter((finding) => finding.hole === hole).map((finding) => {
          const kept = stands(finding, checkers)
          return (
            <li
              key={finding.page}
              className="flex items-center justify-between gap-x-[6px] font-mono text-label leading-[17px]"
            >
              <span className={kept ? 'text-ink-bright' : 'text-ink-muted line-through'}>
                {finding.page}
              </span>
              <span role="img" aria-label={kept ? 'kept' : 'struck out'} className="flex gap-[2px]">
                {finding.votes.slice(0, checkers).map((alarm, i) => (
                  <Ship key={i} alarm={alarm} />
                ))}
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function Check({ checkers, result: { checks } }: { checkers: number; result: Run }) {
  return (
    <div
      data-station="check"
      className={`${PORT} ${checkers > 0 ? 'border-gold/45' : 'border-dashed border-ink-dim'}`}
    >
      <PlateCaption className="mb-[10px]">
        {checks > 0 ? `LINE 3 SENDS ${checks} MORE` : 'LINE 3 SENDS NOBODY'}
      </PlateCaption>
      <div className="grid gap-x-[18px] gap-y-[12px] @min-[366px]:grid-cols-2">
        <Checked hole checkers={checkers} />
        <Checked hole={false} checkers={checkers} />
      </div>
      <p className="mt-[10px] font-body text-note text-ink-body">
        You know which is which. They don’t.
      </p>
    </div>
  )
}

function Voyage() {
  const [picked, setPicked] = useState(CHOICES.length - 1)
  const [laps, setLaps] = useState(0)
  const { checkers } = CHOICES[picked]
  const result = run(checkers)

  const pick = (label: string) => {
    setPicked(CHOICES.findIndex((choice) => choice.label === label))
    setLaps((n) => n + 1)
  }

  return (
    <div className="flex flex-col gap-[28px]">
      <ControlStrip>
        <ChipGroup
          label="CHECKERS FOR EACH FINDING"
          options={CHOICES.map(({ label }) => ({ value: label, label }))}
          value={CHOICES[picked].label}
          onChange={pick}
          event={CONTROL_EVENT}
        />
        <div className="grid font-body text-note text-ink-bright *:col-start-1 *:row-start-1 @2xl:text-center">
          {CHOICES.map(({ gist }) => (
            <p key={gist} aria-hidden="true" className="invisible">
              {gist}
            </p>
          ))}
          <p role="status">{CHOICES[picked].gist}</p>
        </div>
      </ControlStrip>

      <RouteDiagram
        routes={checkers > 0 ? ROUTES : UNCHECKED}
        lap={laps}
        className="grid gap-y-[36px] @2xl:grid-cols-2 @2xl:gap-x-[32px] @5xl:grid-cols-[190px_290px_minmax(0,1fr)] @5xl:gap-x-[48px] @5xl:gap-y-[28px]"
      >
        <Window picked={picked} result={result} />
        <Script picked={picked} result={result} />
        <Search />
        <Check checkers={checkers} result={result} />
      </RouteDiagram>

      <div className="font-body text-note">
        <PlateCaption className="mb-[10px]">TOKENS, ON ONE SCALE</PlateCaption>
        <ScaleBars
          full={MOST_TOKENS}
          bars={[
            {
              label: `Used by all ${result.agents} agents`,
              value: result.tokens,
              display: commas(result.tokens),
            },
            { label: 'Handed to the script', value: result.held, display: commas(result.held) },
            {
              label: 'In the model’s window',
              value: result.window,
              display: commas(result.window),
              highlight: true,
            },
          ]}
        />
      </div>
    </div>
  )
}

const FAULTS = [
  {
    fault: 'IT STOPS EARLY',
    what: 'Asked to check 50 things, an agent may do 35 and call the job finished.',
    fix: 'A line of code runs once for every page. It never decides that 35 will do.',
  },
  {
    fault: 'IT TRUSTS ITSELF',
    what: 'A model tends to rate its own answers above others that are just as good.',
    fix: 'Someone else does the checking, and is told to prove the finding wrong.',
  },
  {
    fault: 'IT DRIFTS',
    what: 'Each time a long chat is summed up, a little of the goal can get lost.',
    fix: 'The goal stays in the script, and every agent starts fresh.',
  },
] as const

/** The plan is a flag, the results are dots, and a dashed frame is a model’s window. */
const Flag = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect width="1.5" height="24" className="fill-gold" />
    <polygon points="1.5,0 17,6 1.5,12" className="fill-gold" />
  </g>
)

const Results = ({ x, y }: { x: number; y: number }) => (
  <g className="fill-blue">
    {[0, 9, 18].map((dx) => (
      <circle key={dx} cx={x + dx} cy={y} r="3" />
    ))}
  </g>
)

const Frame = ({ x, y, w, h }: { x: number; y: number; w: number; h: number }) => (
  <rect
    x={x}
    y={y}
    width={w}
    height={h}
    rx="2"
    strokeDasharray="3 3"
    className="fill-none stroke-ink-nav/70"
  />
)

/** A written page: steps, a task list or a script. */
const Sheet = ({ x, y, w, h }: { x: number; y: number; w: number; h: number }) => (
  <rect x={x} y={y} width={w} height={h} rx="2" className="fill-card stroke-gold" />
)

const Crew = ({
  x,
  y,
  rows,
  columns = 1,
}: {
  x: number
  y: number
  rows: number
  columns?: number
}) => (
  <g className="fill-ink-muted">
    {Array.from({ length: rows * columns }, (_, i) => (
      <polygon
        key={i}
        points="0,0 8,0 14,4.5 8,9 0,9"
        transform={`translate(${x + (i % columns) * 18} ${y + Math.floor(i / columns) * 15})`}
      />
    ))}
  </g>
)

interface Holder {
  name: string
  /** The plate that draws it. */
  plate?: SectionId
  picture: ReactNode
  facts: ReadonlyArray<readonly [term: string, text: string]>
}

const HOLDERS: ReadonlyArray<Holder> = [
  {
    name: 'Subagents',
    plate: 'plate-vi',
    picture: (
      <>
        <Frame x={1} y={8} w={84} h={60} />
        <Flag x={14} y={20} />
        <Results x={48} y={48} />
        <Crew x={120} y={19} rows={3} />
      </>
    ),
    facts: [
      ['DECIDES', 'The model, as it goes.'],
      ['RESULTS', 'In the model’s window.'],
      ['SIZE', 'A few at a time.'],
      ['REUSE', 'A helper: its job and its tools.'],
    ],
  },
  {
    name: 'A skill',
    plate: 'plate-x',
    picture: (
      <>
        <Sheet x={1} y={16} w={30} h={44} />
        <rect x={7} y={26} width={18} height={1.5} className="fill-gold" />
        <rect x={7} y={34} width={18} height={1.5} className="fill-gold" />
        <rect x={7} y={42} width={12} height={1.5} className="fill-gold" />
        <Frame x={45} y={8} w={84} h={60} />
        <Flag x={58} y={20} />
        <Results x={92} y={48} />
        <Crew x={152} y={19} rows={3} />
      </>
    ),
    facts: [
      ['DECIDES', 'The model, with written steps to follow.'],
      ['RESULTS', 'In the model’s window.'],
      ['SIZE', 'A few at a time.'],
      ['REUSE', 'The steps.'],
    ],
  },
  {
    name: 'An agent team',
    plate: 'plate-vi',
    picture: (
      <>
        <Frame x={1} y={8} w={52} h={60} />
        <Flag x={18} y={26} />
        <Sheet x={70} y={16} w={44} h={44} />
        <Results x={83} y={38} />
        <Frame x={131} y={2} w={40} h={32} />
        <Frame x={131} y={42} w={40} h={32} />
      </>
    ),
    facts: [
      ['DECIDES', 'A lead agent, as it goes.'],
      ['RESULTS', 'On a task list they all share.'],
      ['SIZE', 'A handful, each a full session.'],
      ['REUSE', 'The team: who does what.'],
    ],
  },
  {
    name: 'A script',
    picture: (
      <>
        <Frame x={1} y={8} w={40} h={60} />
        <Sheet x={56} y={8} w={52} h={60} />
        <Flag x={74} y={17} />
        <Results x={73} y={56} />
        <Crew x={124} y={4} rows={5} columns={3} />
      </>
    ),
    facts: [
      ['DECIDES', 'The code. It was settled before anyone set out.'],
      ['RESULTS', 'In the script.'],
      ['SIZE', 'Dozens, or hundreds.'],
      ['REUSE', 'The whole run.'],
    ],
  },
]

const KEYS: ReadonlyArray<readonly [name: string, mark: ReactNode]> = [
  ['the plan', <Flag key="flag" x={2} y={0} />],
  ['the results', <Results key="results" x={4} y={12} />],
  ['a model’s window', <Frame key="frame" x={1} y={3} w={26} h={18} />],
  ['an agent', <Crew key="crew" x={8} y={8} rows={1} />],
]

function WhoHoldsThePlan() {
  return (
    <div className="border-t border-gold/30 pt-[24px]">
      <PlateCaption className="mb-[6px]">WHO HOLDS THE PLAN</PlateCaption>
      <p className="max-w-[76ch] font-body text-note text-ink-body">
        Here are four ways to put agents to work. What differs is who decides the next step. Claude
        Code has all four, and calls the last one a dynamic workflow. Ask it to “use a workflow” and
        it writes the script for you. The agents then go out up to 16 at a time.
      </p>
      <ul className="mt-[14px] mb-[20px] flex flex-wrap gap-x-[22px] gap-y-[6px] font-mono text-label text-ink-muted">
        {KEYS.map(([name, mark]) => (
          <li key={name} className="flex items-center gap-[8px]">
            <svg aria-hidden="true" viewBox="0 0 28 24" className="h-[24px] w-[28px]">
              {mark}
            </svg>
            {name}
          </li>
        ))}
      </ul>
      <div className="grid gap-x-[26px] gap-y-[34px] @2xl:grid-cols-2 @5xl:grid-cols-4 @5xl:grid-rows-[repeat(6,auto)] @5xl:gap-y-0">
        {HOLDERS.map(({ name, plate, picture, facts }) => (
          <div key={name} className="@5xl:row-span-6 @5xl:grid @5xl:grid-rows-subgrid">
            <h4 className="font-display text-[19px] leading-[1.35] font-medium">
              {plate ? (
                <RouteLink
                  to={plate}
                  className="text-ink-bright underline decoration-gold/60 decoration-1 underline-offset-[5px]"
                >
                  {name}
                </RouteLink>
              ) : (
                <span className="text-gold">{name}</span>
              )}
            </h4>
            <svg aria-hidden="true" viewBox="0 0 186 76" className="my-[12px] h-[76px] w-[186px]">
              {picture}
            </svg>
            <dl className="font-body text-note text-ink-body @5xl:contents">
              {facts.map(([term, text]) => (
                <div
                  key={term}
                  className="grid grid-cols-[84px_minmax(0,1fr)] items-baseline border-t border-ink-nav/18 py-[8px] @5xl:block"
                >
                  <dt className="font-mono text-label font-medium tracking-[.08em] text-ink-muted">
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
  )
}

/** The sounding's worked example: Bun, moved from Zig to Rust. The figures are published. */
const PORT_OF_BUN = [
  { term: 'TRIAL', text: '3 of the 1,448 files came first, to get the instructions right.' },
  {
    term: 'EACH FILE',
    text: 'One agent did the work. Two more looked for faults, and saw only the change, not the reasons for it. A fourth fixed what they found.',
  },
  {
    term: 'AT ONCE',
    text: 'Up to 64 agents: four scripts of 16, each with a copy of the code to itself.',
  },
  { term: 'COST', text: 'About $165,000 at API prices.' },
  {
    term: 'AFTER',
    text: 'Every test passed, and 19 known bugs got through all the same. They have been fixed since, and the new version came out in August 2026.',
  },
]

export function PlateXI() {
  return (
    <PlateSheet label="Plate XI — Orchestration">
      <PlateTitleRow no="PLATE XI" title="The Fleet" subject="SUBJECT · ORCHESTRATION" />
      <PlateLede>
        One agent can send out a few others and keep track of them. Past that, the plan has to move.
        The model writes it down as a script, and the script sends out the fleet, gathers what comes
        back, and has it checked.
      </PlateLede>

      <Voyage />

      <div className="border-t border-gold/30 pt-[24px]">
        <PlateCaption className="mb-[14px]">WHAT ONE LONG RUN GETS WRONG</PlateCaption>
        <div className="grid gap-x-[32px] gap-y-[24px] font-body text-note @3xl:grid-cols-3 @3xl:grid-rows-[repeat(3,auto)] @3xl:gap-y-0">
          {FAULTS.map(({ fault, what, fix }) => (
            <div key={fault} className="@3xl:row-span-3 @3xl:grid @3xl:grid-rows-subgrid">
              <h4 className="font-mono text-label font-medium tracking-[.08em] text-ink-muted">
                {fault}
              </h4>
              <p className="mt-[4px] text-ink-body">{what}</p>
              <p className="mt-[10px] border-l-2 border-gold pl-[12px] text-ink-bright">{fix}</p>
            </div>
          ))}
        </div>
      </div>

      <WhoHoldsThePlan />

      <Sounding
        plate="plate-xi"
        teaser="How a million lines of code moved to a new language in eleven days, and what still got through."
        example={{
          title: 'A real fleet: a million lines in eleven days',
          body: (
            <>
              <p>
                Bun is a program that runs JavaScript. It was written in a language called Zig. In
                2026 one engineer had it rewritten in another, Rust, with about 50 scripts like the
                one above:
              </p>
              <dl className="divide-y divide-ink-nav/18 border-y border-ink-nav/18">
                {PORT_OF_BUN.map(({ term, text }) => (
                  <div
                    key={term}
                    className="grid gap-x-[24px] py-[9px] @2xl:grid-cols-[90px_minmax(0,1fr)]"
                  >
                    <dt className="pt-[2px] font-mono text-label font-medium tracking-[.08em] text-ink-muted">
                      {term}
                    </dt>
                    <dd>{text}</dd>
                  </div>
                ))}
              </dl>
              <p>
                Few jobs are worth that much. Try a small piece first, as Bun did, and see what it
                costs.
              </p>
            </>
          ),
        }}
        tradeOff={{
          title: 'Sure, against flexible',
          body: (
            <>
              <p>
                A script does the same thing for every page, and you can read it before it runs. But
                it can’t change its mind. If page 12 shows that the question was wrong, the other 36
                agents still set out. When you don’t yet know what a job needs, let a model decide
                as it goes.
              </p>
              <p>
                Nor is a vote a proof. In one published case ten reviewers, all of them agents,
                agreed on a security hole that wasn’t there. One test settled it. Where a claim can
                be tested, have the script test it.
              </p>
            </>
          ),
        }}
        figures="The 48 pages, the findings, the votes and the token counts are made up. The 35 out of 50 is Anthropic’s example, not a measurement. Bun’s figures come from the engineer who did the port and works at Anthropic, which owns Bun."
      />

      <PlateFooter left={<Reviewed plate="plate-xi" />} right="ORDERS IN WRITING" />
    </PlateSheet>
  )
}
