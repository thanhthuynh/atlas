import { Fragment, useState } from 'react'
import {
  PlateSheet,
  PlateTitleRow,
  PlateLede,
  PlateCaption,
  PlateFooter,
} from '@/components/PlateSheet'
import { ChipGroup, ControlStrip, Gist } from '@/components/controls'
import type { Route } from '@/components/plotRoutes'
import { RouteDiagram } from '@/components/RouteDiagram'
import { ScaleBars } from '@/components/ScaleBars'
import { Reviewed, Sounding } from '@/components/Sounding'
import { Swap } from '@/components/Swap'
import type { AnalyticsEvent } from '@/analytics/events'
import { commas } from '@/plates/format'

/**
 * Plate VI — The Scouting Party (Subagents).
 *
 * A lead agent sends dashed gold orders out to three scouts, and solid blue
 * findings come home. Each scout's bars show how much it read against how
 * little it returned. The reader can also have the lead do the reading itself:
 * its window fills, and the light walks the trails one at a time. Below: the
 * cost, when to send scouts and when not to, and how a team that shares its plan
 * differs from a lead that keeps it.
 */

const CARD = 'rounded-[3px] border border-gold/35 bg-card px-[18px] py-[16px]'
const CARD_LABEL = 'font-mono text-label font-medium tracking-[.1em] text-gold'

// illustrative — a made-up question, not measured
const SCOUTS = [
  {
    key: 'A',
    job: 'Reads the release notes',
    finding: '“Two breaking changes, both in refunds.”',
    read: 38_000,
    returned: 1_100,
  },
  {
    key: 'B',
    job: 'Searches our code',
    finding: '“Eleven calls. One of them is a refund.”',
    read: 52_000,
    returned: 1_400,
  },
  {
    key: 'C',
    job: 'Checks the open bug reports',
    finding: '“One bug that could touch us, with a fix.”',
    read: 26_000,
    returned: 900,
  },
] as const

const total = (what: 'read' | 'returned') => SCOUTS.reduce((sum, scout) => sum + scout[what], 0)
/** One scale for every bar, so a scout's finding is as thin as it should be. */
const MOST_READ = Math.max(...SCOUTS.map(({ read }) => read))

// illustrative — a round number for the lead's window
const LEAD_WINDOW = 200_000

/** The same three trails both times. What changes is when each one is walked. */
const trails = (beatOf: (trail: number) => number): ReadonlyArray<Route> =>
  SCOUTS.flatMap(({ key }, i): Route[] => [
    { from: 'lead', to: key, beats: [beatOf(i)] },
    { from: key, to: 'lead', kind: 'return', beats: [beatOf(i) + 1] },
  ])

/** Who does the reading: scouts, side by side, or the lead, one trail after another. */
const READERS = [
  {
    label: 'THREE SCOUTS',
    gist: 'Each scout reads in a window of its own, and all three work at once. Only their findings come back.',
    routes: trails(() => 0),
    out: 'orders',
    home: 'findings',
    work: 'The lead splits the question into trails that don’t depend on each other, sends a scout down each one, and puts their findings together:',
    takesIn: total('returned'),
  },
  {
    label: 'THE LEAD',
    gist: 'The lead takes the trails one after another, and everything it reads stays in its window.',
    routes: trails((trail) => 2 * trail),
    out: 'goes out',
    home: 'all it read',
    work: 'The lead goes down each trail itself, and comes to the same answer:',
    takesIn: total('read'),
  },
] as const

const SCOUTED = 0
const CONTROL_EVENT: AnalyticsEvent = 'cta-plate-control'

function LeadCard({ picked }: { picked: number }) {
  const { takesIn } = READERS[picked]
  return (
    <div data-station="lead" className={`${CARD} @3xl:row-span-3`}>
      <div className={`mb-[8px] ${CARD_LABEL}`}>LEAD AGENT</div>
      <h3 className="mb-[6px] font-display text-[20px] leading-[1.35] font-medium text-ink-bright">
        “Is it safe to upgrade our payments library?”
      </h3>
      <Swap
        items={READERS.map(({ work }) => work)}
        picked={picked}
        className="font-body text-note text-ink-body"
      />
      <p className="mt-[6px] font-body text-note text-ink-bright">
        “Yes, once we change one refund call.”
      </p>
      <dl className="mt-[12px] border-t border-ink-nav/18 pt-[12px]">
        <TokenBar
          label="WINDOW"
          tokens={takesIn}
          full={LEAD_WINDOW}
          display={`${Math.round((takesIn / LEAD_WINDOW) * 100)}%`}
          hue="bg-blue"
        />
      </dl>
      <Swap
        items={READERS.map((reader, i) => (
          <Fragment key={reader.label}>
            Its {LEAD_WINDOW / 1000}K window takes in{' '}
            <span className="whitespace-nowrap text-ink-bright">
              {commas(reader.takesIn)} tokens
            </span>
            , not {commas(READERS[1 - i].takesIn)}.
          </Fragment>
        ))}
        picked={picked}
        className="mt-[6px] font-body text-note text-ink-soft"
      />
    </div>
  )
}

interface TokenBarProps {
  label: string
  tokens: number
  hue: string
  /** What a full bar stands for. Every trail shares one scale. */
  full?: number
  display?: string
}

function TokenBar({
  label,
  tokens,
  hue,
  full = MOST_READ,
  display = commas(tokens),
}: TokenBarProps) {
  return (
    <div className="grid grid-cols-[62px_minmax(0,1fr)_52px] items-center gap-x-[10px] font-mono text-label">
      <dt className="text-ink-muted">{label}</dt>
      <dd className="contents">
        <span aria-hidden="true" className="h-[7px] bg-gold/8">
          <span
            className={`block h-full transition-[width] duration-500 motion-reduce:transition-none ${hue}`}
            style={{ width: `${(tokens / full) * 100}%` }}
          />
        </span>
        <span className="text-right font-medium text-ink-bright">{display}</span>
      </dd>
    </div>
  )
}

/** One trail, and whoever walks it. */
function TrailCard({ scout, scouted }: { scout: (typeof SCOUTS)[number]; scouted: boolean }) {
  const { key, job, finding, read, returned } = scout
  return (
    <div data-station={key} className={`${CARD} mx-[26px] @3xl:col-start-3 @3xl:mx-0`}>
      <div className="flex flex-col gap-x-[12px] @xs:flex-row @xs:items-baseline @xs:justify-between">
        <span className={CARD_LABEL}>{scouted ? `SUBAGENT ${key}` : 'THE LEAD'}</span>
        <span className="font-mono text-label text-ink-muted">
          {scouted ? 'fresh window' : 'same window'}
        </span>
      </div>
      <h3 className="mt-[4px] font-display text-[18px] leading-[1.35] font-medium text-ink-bright">
        {job}
      </h3>
      <p className="font-body text-note text-ink-body">{finding}</p>
      <dl className="mt-[8px] flex flex-col gap-[2px]">
        <TokenBar label="READ" tokens={read} hue="bg-gold/60" />
        <TokenBar
          label={scouted ? 'RETURNED' : 'KEPT'}
          tokens={scouted ? returned : read}
          hue="bg-blue"
        />
      </dl>
    </div>
  )
}

const SEND = [
  'The search is long, and only the answer matters.',
  'The jobs don’t depend on each other.',
  'A job should have fewer tools than the lead, such as read only.',
]

const STAY = [
  'Each step builds on the one before it.',
  'You want to steer as the work goes on.',
  'The job is small. A scout starts from nothing and has to catch up first.',
]

function When({ caption, items, mark }: { caption: string; items: string[]; mark: string }) {
  return (
    <div>
      <PlateCaption className="mb-[8px]">{caption}</PlateCaption>
      <ul className="flex flex-col gap-[8px]">
        {items.map((item) => (
          <li
            key={item}
            className="grid grid-cols-[9px_minmax(0,1fr)] gap-x-[12px] font-body text-note text-ink-body"
          >
            <span aria-hidden="true" className={`mt-[7px] h-[9px] w-[9px] rotate-45 ${mark}`} />
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
}

const PARTY: ReadonlyArray<Route> = ['a', 'b', 'c'].flatMap((key): Route[] => [
  { from: 'plan', to: key },
  { from: key, to: 'plan', kind: 'return' },
])

const TEAM: ReadonlyArray<Route> = [
  { from: 'plan', to: 'a' },
  { from: 'plan', to: 'b' },
  { from: 'plan', to: 'c' },
  { from: 'a', to: 'b', kind: 'return' },
  { from: 'b', to: 'a', kind: 'return' },
  { from: 'b', to: 'c', kind: 'return' },
  { from: 'c', to: 'b', kind: 'return' },
]

const HOLDERS = [
  {
    name: 'Subagents',
    holder: 'THE LEAD',
    routes: PARTY,
    members: ['SCOUT', 'SCOUT', 'SCOUT'],
    facts: [
      ['PLAN', 'In the lead’s own window. Each scout is given one job.'],
      ['TALK', 'Scouts report back to the lead.'],
      ['FITS', 'Jobs where only the result matters.'],
      ['COST', 'Less. Only the findings come back.'],
    ],
  },
  {
    name: 'Agent team',
    holder: 'SHARED TASK LIST',
    routes: TEAM,
    members: ['LEAD', 'TEAMMATE', 'TEAMMATE'],
    facts: [
      ['PLAN', 'On a list they all see. Each takes the next open task.'],
      ['TALK', 'Teammates message each other directly.'],
      ['FITS', 'Work that needs discussion, such as testing rival theories about a bug.'],
      ['COST', 'More. Every teammate is a full session.'],
    ],
  },
] as const

/** The same three agents twice; only the gold flag, the plan, changes hands. */
function PlanHolder({ holder }: { holder: (typeof HOLDERS)[number] }) {
  return (
    <div className="flex flex-col gap-[16px]">
      <h4 className="font-display text-[19px] leading-[1.35] font-medium text-ink-bright">
        {holder.name}
      </h4>
      <RouteDiagram
        routes={holder.routes}
        className="grid grid-cols-3 gap-x-[26px] gap-y-[46px] text-center @xs:gap-x-[34px] font-mono text-label font-medium @5xl:gap-x-[54px]"
      >
        <div
          data-station="plan"
          className="col-span-3 flex flex-wrap items-center justify-center gap-x-[12px] gap-y-[4px] rounded-[3px] border border-gold/35 bg-card px-[12px] py-[10px]"
        >
          <span className="text-ink-bright">{holder.holder}</span>
          <span className="rounded-[2px] bg-gold px-[8px] py-[1px] text-sheet">THE PLAN</span>
        </div>
        {holder.members.map((member, i) => (
          <div
            key={i}
            data-station={'abc'[i]}
            className="rounded-[3px] border border-gold/35 bg-card py-[10px] text-ink-bright"
          >
            {member}
          </div>
        ))}
      </RouteDiagram>
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-[18px] gap-y-[8px] font-body text-note text-ink-body">
        {holder.facts.map(([term, text]) => (
          <div key={term} className="contents">
            <dt className="pt-[2px] font-mono text-label font-medium tracking-[.08em] text-ink-muted">
              {term}
            </dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

/** Party sizes from the published rule; the questions are made up. */
const PARTY_SIZES = [
  { ask: '“When did version 4 come out?”', send: '1 agent, making 3 to 10 tool calls' },
  { ask: '“Which of these libraries suits us?”', send: '2 to 4 scouts, 10 to 15 calls each' },
  { ask: '“How is everyone else solving this?”', send: 'More than 10, each with its own patch' },
] as const

export function PlateVI() {
  const [picked, setPicked] = useState(SCOUTED)
  const [laps, setLaps] = useState(0)
  const { label, routes, out, home } = READERS[picked]

  const pick = (next: string) => {
    setPicked(READERS.findIndex((reader) => reader.label === next))
    setLaps((n) => n + 1)
  }

  return (
    <PlateSheet label="Plate VI — Subagents">
      <PlateTitleRow no="PLATE VI" title="The Scouting Party" subject="SUBJECT · SUBAGENTS" />
      <PlateLede>
        A lead agent can send subagents to do part of the work. Each starts with a fresh window,
        follows one trail to its end, and brings back only what it found. The lead never has to read
        the rest.
      </PlateLede>

      <ControlStrip>
        <ChipGroup
          label="WHO READS"
          options={READERS.map((reader) => ({ value: reader.label, label: reader.label }))}
          value={label}
          onChange={pick}
          event={CONTROL_EVENT}
        />
        <Gist all={READERS.map(({ gist }) => gist)} picked={picked} />
      </ControlStrip>

      <RouteDiagram
        routes={routes}
        lap={laps}
        className="flex flex-col gap-[16px] @3xl:grid @3xl:grid-cols-[minmax(0,1fr)_minmax(0,.6fr)_minmax(0,1.3fr)] @3xl:items-center @3xl:gap-x-0 @5xl:grid-cols-[minmax(0,1fr)_minmax(0,.6fr)_minmax(0,1.2fr)]"
      >
        <LeadCard picked={picked} />
        {/* Stacked, these two sit by the margins their routes run in; side by
            side, just outside the fan where the outer routes arrive. */}
        <div className="flex justify-between px-[26px] font-mono text-label font-medium tracking-[.06em] @3xl:row-span-3 @3xl:flex-col @3xl:items-end @3xl:self-stretch @3xl:px-[16px] @3xl:py-[18px]">
          <span className="text-gold">{out} ▸</span>
          <span className="text-blue">◂ {home}</span>
        </div>
        {SCOUTS.map((scout) => (
          <TrailCard key={scout.key} scout={scout} scouted={picked === SCOUTED} />
        ))}
      </RouteDiagram>

      <div className="grid gap-x-[44px] gap-y-[26px] border-t border-gold/30 pt-[24px] @2xl:grid-cols-2 @5xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <div className="font-body text-note text-ink-body @2xl:col-span-2 @5xl:col-span-1">
          <PlateCaption className="mb-[8px]">WHAT IT COSTS</PlateCaption>
          <p className="mb-[14px]">
            Every scout fills a window of its own. In 2025 Anthropic compared the tokens its systems
            used with a plain chat:
          </p>
          <ScaleBars
            bars={[
              { label: 'A chat', value: 1, display: '1×' },
              { label: 'One agent', value: 4, display: 'about 4×' },
              { label: 'A lead and scouts', value: 15, display: 'about 15×', highlight: true },
            ]}
          />
        </div>
        <When caption="SEND SCOUTS WHEN" items={SEND} mark="bg-gold" />
        <When caption="STAY TOGETHER WHEN" items={STAY} mark="border-[1.5px] border-gold" />
      </div>

      <div className="border-t border-gold/30 pt-[24px]">
        <PlateCaption className="mb-[6px]">WHO HOLDS THE PLAN</PlateCaption>
        <p className="mb-[20px] max-w-[76ch] font-body text-note text-ink-body">
          Agents can also work as a team, and the difference is who holds the plan. Claude Code has
          both. Its agent teams are an experiment, off until you turn them on.
        </p>
        <div className="grid gap-x-[56px] gap-y-[34px] @3xl:grid-cols-2">
          {HOLDERS.map((holder) => (
            <PlanHolder key={holder.name} holder={holder} />
          ))}
        </div>
      </div>

      <Sounding
        plate="plate-vi"
        teaser="How many scouts a question deserves, and why code splits less well than research."
        example={{
          title: 'How big a party?',
          body: (
            <>
              <p>
                Agents are poor judges of this. Early versions of Anthropic’s research system sent
                50 subagents after simple questions. So the team wrote the size into its
                instructions:
              </p>
              <dl className="divide-y divide-ink-nav/18 border-y border-ink-nav/18">
                {PARTY_SIZES.map(({ ask, send }) => (
                  <div
                    key={ask}
                    className="flex flex-col gap-x-[24px] py-[9px] @2xl:flex-row @2xl:justify-between"
                  >
                    <dt className="text-ink-bright italic">{ask}</dt>
                    <dd>{send}</dd>
                  </div>
                ))}
              </dl>
              <p>
                By that rule, three scouts comparing libraries make 30 to 45 calls between them. One
                agent settles the date in 10 or fewer.
              </p>
            </>
          ),
        }}
        tradeOff={{
          title: 'Breadth, against agreement',
          body: (
            <>
              <p>
                Scouts cover ground quickly, and the lead’s window stays clear. But no scout knows
                what the others decided. When their work has to fit together, two sensible choices
                can still clash.
              </p>
              <p>
                That is why research splits well: its trails rarely touch. On Anthropic’s own
                research tests, a lead with scouts beat a single agent by 90%. Most coding splits
                less well, because one part leans on the next.
              </p>
            </>
          ),
        }}
        figures="The three multiples, the 90% and the party sizes are Anthropic’s, published in 2025 about its own research system. The payments question, its answers and its token counts are made up. Real summaries often run 1,000 to 2,000 tokens."
      />

      <PlateFooter left={<Reviewed plate="plate-vi" />} right="APART · IN PARALLEL" />
    </PlateSheet>
  )
}
