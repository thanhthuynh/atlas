import { useId, useState, type ReactNode } from 'react'
import {
  PlateSheet,
  PlateTitleRow,
  PlateLede,
  PlateCaption,
  PlateFooter,
} from '@/components/PlateSheet'
import type { Leg } from '@/components/plotRoutes'
import { RouteDiagram } from '@/components/RouteDiagram'
import { RouteLink } from '@/components/RouteLink'
import { Reviewed, Sounding } from '@/components/Sounding'
import { Swap } from '@/components/Swap'
import type { AnalyticsEvent } from '@/analytics/events'
import { getSectionById, plateNumeral, type SectionId } from '@/plates/plates.config'

/**
 * Plate XII — The Ship's Log (Shipping).
 *
 * One real change to this site, from the ask to the release: the repair that
 * made it fit on a phone. Seven stops run down three lanes, by who had a hand in
 * each. Two phones, drawn to scale, show the branch and the live site at the
 * stop the reader picks, and a page of the log says what the agent knew there,
 * what it could use and what a person decided. Below, the same seven stops for
 * any project, each with the plate that explains it.
 *
 * Nothing here is illustrative. The facts are on the public record of pull
 * request 25: on 2026-12-29 (UTC), committed 20:45:46, opened 20:45:50, merged
 * 20:48:13, live 20:49:05, with the rebuild (26) live at 21:30:14. The widths
 * were measured on builds of the site from just before and just after it.
 */

const PULL_REQUEST = 'https://github.com/thanhthuynh/llm-visualization/pull/25'

const LANES = ['PERSON', 'AGENT', 'CODE'] as const

/** What a phone showed: nothing yet, sheets too wide for it, or sheets that fit. */
type Screen = 'none' | 'wide' | 'fits'

interface Stop {
  name: string
  /** The first and last lane with a hand in it. */
  hands: readonly [first: number, last: number]
  text: string
  branch: { screen: Screen; says: string }
  live: { screen: Screen; says: string }
  /** What the stop left behind. */
  left: { caption: string; body: ReactNode }
  context: string
  tools: string
  decision: string
  why: string
}

const NO_BRANCH = { screen: 'none', says: 'No copy yet' } as const
const REPAIRED = { screen: 'fits', says: 'Fits' } as const
const BROKEN = { screen: 'wide', says: 'Runs off both sides' } as const

const STOPS: ReadonlyArray<Stop> = [
  {
    name: 'BRIEF',
    hands: [0, 0],
    text: 'The owner of this site asks an agent to look it over and plan how to make it better.',
    branch: NO_BRANCH,
    live: BROKEN,
    left: {
      caption: 'THE ASK, IN SHORT',
      body: <Words>Look over the live site. Plan how to make it better.</Words>,
    },
    context: 'The live site, its code, and the rules the project keeps in a file.',
    tools: 'None. It’s a message.',
    decision: 'The owner says what is wanted, and leaves the how open.',
    why: 'Without one, an agent has to guess what matters to you.',
  },
  {
    name: 'PLAN',
    hands: [0, 1],
    text: 'The agent opens the live site at the size of a phone, and every sheet runs off the screen. It puts repairs first in its plan, and the owner agrees.',
    branch: NO_BRANCH,
    live: BROKEN,
    left: {
      caption: 'THE PLAN, IN SHORT',
      body: (
        <ol className="font-body text-note text-ink-soft">
          {[
            'Repair what is broken',
            'Rebuild the layout for any screen',
            'Fuller plates, and new ones',
          ].map((part, i) => (
            <li
              key={part}
              className={`grid grid-cols-[20px_minmax(0,1fr)] items-baseline ${
                i === 0 ? 'font-medium text-ink-bright' : ''
              }`}
            >
              <span className="font-mono text-label text-gold">{i + 1}</span>
              {part}
            </li>
          ))}
        </ol>
      ),
    },
    context: 'What it finds on the site. The brief said nothing about phones.',
    tools: 'A browser, and ways to read files. It changes nothing.',
    decision: 'The agent suggests an order. The owner picks it.',
    why: 'It could have gone straight to new drawings, and left phones broken.',
  },
  {
    name: 'BUILD',
    hands: [1, 1],
    text: 'On a branch, which is a copy of the code, the agent makes the repair. The site was going by the wrong width.',
    branch: REPAIRED,
    live: BROKEN,
    left: {
      caption: 'THE REPAIR · 20:45 UTC',
      body: (
        <code className="flex flex-col gap-[4px] font-mono text-label *:pl-[2ch] *:indent-[-2ch]">
          <span className="text-ink-muted">− const vw = window.innerWidth</span>
          <span className="text-ink-bright">
            + const vw = document.
            <wbr />
            documentElement.
            <wbr />
            clientWidth || window.innerWidth
          </span>
        </code>
      ),
    },
    context: 'The plan, the project’s rules, and the file that sizes a sheet.',
    tools: 'Ways to edit files and run commands, and a browser to measure with.',
    decision: 'None. Nothing on a branch reaches a visitor, so the agent can get on with it.',
    why: 'On the live site, every half-finished step would show.',
  },
  {
    name: 'TEST',
    hands: [2, 2],
    text: 'A new test opens all 11 sheets at the size of a phone. It fails on the old code and passes on the new.',
    branch: REPAIRED,
    live: BROKEN,
    left: {
      caption: 'DOES EVERY SHEET FIT?',
      body: (
        <dl className="grid grid-cols-[auto_minmax(0,1fr)_auto] gap-x-[14px] gap-y-[4px] font-body text-note">
          {[
            { code: 'Old code', off: '11 of 11 run off', verdict: 'FAIL', tone: 'text-ink-muted' },
            { code: 'New code', off: '0 of 11 run off', verdict: 'PASS', tone: 'text-gold' },
          ].map(({ code, off, verdict, tone }) => (
            <div key={code} className="col-span-3 grid grid-cols-subgrid items-baseline">
              <dt className="text-ink-body">{code}</dt>
              <dd className="text-ink-bright">{off}</dd>
              <dd className={`font-mono text-label font-medium ${tone}`}>{verdict}</dd>
            </div>
          ))}
        </dl>
      ),
    },
    context: 'The repaired copy, in a browser 390 pixels wide.',
    tools: 'A script that drives the browser the same way every time.',
    decision: 'None. It passes or it fails, and nobody can talk it round.',
    why: 'All 134 unit tests passed on the broken site. No test had ever opened it at the size of a phone.',
  },
  {
    name: 'REVIEW',
    hands: [1, 2],
    text: 'The agent opens a pull request. It says what changed, what was checked and what is still wrong. The web host builds a copy of the site to try.',
    branch: REPAIRED,
    live: BROKEN,
    left: {
      caption: 'THE WRITE-UP · 20:45 UTC',
      body: (
        <Words>
          “Plates now fit on phones but still shrink as one sheet, so text is very small there
          without zooming.”
        </Words>
      ),
    },
    context: 'The whole change: 16 files, with this repair and a few others.',
    tools: 'GitHub for the write-up, and the web host for the copy.',
    decision: 'The owner can read it, try it, ask for changes or say no.',
    why: 'Otherwise there is only the agent’s word that it’s done.',
  },
  {
    name: 'APPROVE',
    hands: [0, 0],
    text: 'The owner says yes, and the change is merged into the code that the live site is built from. Visitors still get the old site.',
    branch: REPAIRED,
    live: { screen: 'wide', says: '52 seconds to go' },
    left: {
      caption: 'MERGED · 20:48 UTC',
      body: (
        <Words>
          <a
            href={PULL_REQUEST}
            className="underline decoration-gold/60 decoration-1 underline-offset-[4px] hover:decoration-gold"
          >
            Pull request 25
          </a>
          , which anyone can read.
        </Words>
      ),
    },
    context: 'The write-up, the test results and the copy.',
    tools: 'A yes. The agent does the merging.',
    decision: 'This one. It changes what every visitor gets, so it stays with a person.',
    why: 'An agent can be wrong and sound sure.',
  },
  {
    name: 'RELEASE',
    hands: [1, 2],
    text: 'The merge sets off a build, and 52 seconds later the repaired site is live. The agent opens it to make sure.',
    branch: { screen: 'none', says: 'Merged' },
    live: REPAIRED,
    left: {
      caption: 'LIVE · 20:49 UTC',
      body: (
        <Words>
          Every sheet fits. The text is still too small to read, and that is next on the list.
        </Words>
      ),
    },
    context: 'The merged code.',
    tools: 'The web host builds and publishes. Then the agent’s browser, on the live site.',
    decision: 'None, unless something looks wrong. The owner can put the last version back.',
    why: 'A change can pass every test and still go wrong on the live site.',
  },
]

const ROUTES: ReadonlyArray<Leg> = STOPS.slice(1).map(({ name }, i) => ({
  from: STOPS[i].name,
  to: name,
}))

/** The way in to each stop. */
const TRAILS: ReadonlyArray<ReadonlyArray<Leg>> = [[], ...ROUTES.map((leg) => [leg])]

const CONTROL_EVENT: AnalyticsEvent = 'cta-plate-control'

function Words({ children }: { children: ReactNode }) {
  return (
    <p className="font-display text-[17px] leading-[1.4] font-medium text-ink-bright">{children}</p>
  )
}

/** What the sheets looked like, in CSS pixels, before the repair: three of them, 787 by 590. */
function Sheets() {
  const line = 'fill-ink-nav/60'
  const box = 'fill-none stroke-ink-nav/60 [vector-effect:non-scaling-stroke]'
  return (
    <>
      {[0, 1, 2].map((n) => (
        <g key={n} transform={`translate(6.5 ${64 + n * 613})`}>
          <rect
            width="787"
            height="590"
            className="fill-sheet stroke-gold/70 [vector-effect:non-scaling-stroke]"
          />
          <rect x="280" y="58" width="227" height="20" className="fill-ink-bright" />
          <rect x="190" y="112" width="407" height="9" className={line} />
          <rect x="290" y="130" width="207" height="9" className={line} />
        </g>
      ))}
      {/* Plate I: the context window, over three columns of notes. */}
      <g transform="translate(6.5 64)">
        <rect x="58" y="246" width="671" height="62" className={box} />
        <rect x="58" y="246" width="14" height="62" className="fill-blue" />
        <rect x="72" y="246" width="378" height="62" className="fill-gold/60" />
        {[58, 290, 522].flatMap((x) =>
          [462, 482, 502].map((y, i) => (
            <rect
              key={`${x}-${y}`}
              x={x}
              y={y}
              width={i === 2 ? 110 : 190}
              height="9"
              className={line}
            />
          )),
        )}
      </g>
      {/* Plate II: the order of reading, beside what the orders set. */}
      <g transform="translate(6.5 677)">
        {[210, 266, 322, 378].map((y, i) => (
          <rect
            key={y}
            x="58"
            y={y}
            width="320"
            height="42"
            className={
              i === 0 ? 'fill-gold/20 stroke-gold [vector-effect:non-scaling-stroke]' : box
            }
          />
        ))}
        {[216, 242, 268, 294, 320, 346].map((y) => (
          <rect key={y} x="410" y={y} width="240" height="9" className={line} />
        ))}
      </g>
      {/* Plate III: the chart of passages, beside the ones it found. */}
      <g transform="translate(6.5 1290)">
        <rect x="58" y="168" width="466" height="300" className={box} />
        <rect x="544" y="168" width="185" height="300" className={box} />
      </g>
    </>
  )
}

/** A phone 390 pixels wide. What runs off its screen is drawn faint. */
function Phone({ screen }: { screen: Screen }) {
  const id = useId()
  const sheets = (
    <g
      className="transition-[transform,opacity] duration-500 motion-reduce:transition-none"
      style={{
        // 374 pixels, the width of a sheet once it was repaired.
        transform: `scale(${screen === 'wide' ? 1 : 374 / 787})`,
        transformOrigin: '400px 64px',
        opacity: screen === 'none' ? 0 : 1,
      }}
    >
      <Sheets />
    </g>
  )
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 800 860"
      className="w-full max-w-[150px] @6xl:max-w-[184px]"
    >
      <clipPath id={`${id}screen`}>
        <rect x="205" y="8" width="390" height="844" rx="40" />
      </clipPath>
      <clipPath id={`${id}around`}>
        <rect y="8" width="800" height="844" />
      </clipPath>
      <g clipPath={`url(#${id}around)`} opacity="0.28">
        {sheets}
      </g>
      <g clipPath={`url(#${id}screen)`}>
        <rect x="205" y="8" width="390" height="844" className="fill-page" />
        {sheets}
      </g>
      <rect
        x="205"
        y="8"
        width="390"
        height="844"
        rx="40"
        strokeWidth="1.5"
        strokeDasharray={screen === 'none' ? '4 4' : undefined}
        className={`fill-none [vector-effect:non-scaling-stroke] ${
          screen === 'none' ? 'stroke-ink-dim' : 'stroke-ink-bright'
        }`}
      />
    </svg>
  )
}

/** The branch over the live site, or beside it: only a yes carries one to the other. */
function Phones({ step }: { step: number }) {
  return (
    <div className="col-start-2 row-span-8 row-start-1 flex flex-col gap-[14px] @2xl:col-auto @2xl:row-auto @2xl:self-center @3xl:grid @3xl:grid-cols-2 @3xl:gap-x-[10px] @5xl:self-stretch">
      {(['branch', 'live'] as const).map((side) => (
        <div key={side} className="flex flex-col items-center text-center">
          <h3 className="mb-[6px] font-mono text-label font-medium tracking-[.06em] text-ink-muted">
            {side === 'branch' ? 'THE BRANCH' : 'THE LIVE SITE'}
          </h3>
          <Phone screen={STOPS[step][side].screen} />
          <p className="mt-[4px] font-body text-note leading-[1.35] text-ink-bright">
            <Swap items={STOPS.map((stop) => stop[side].says)} picked={step} />
          </p>
        </div>
      ))}
    </div>
  )
}

/** The page of the log for the picked stop. */
function LogPage({ step }: { step: number }) {
  return (
    <Swap
      as="div"
      picked={step}
      className="col-span-2 row-start-9 mt-[22px] rounded-[3px] border border-gold/45 bg-card *:p-[16px] @2xl:col-auto @2xl:row-auto @2xl:mt-0 @2xl:*:p-[20px] @5xl:flex-1"
      items={STOPS.map(({ name, text, left, context, tools, decision, why }) => (
        <div key={name} className="flex flex-col gap-[14px]">
          <div className="@2xl:hidden">
            <PlateCaption className="mb-[4px]">{name}</PlateCaption>
            <p className="font-body text-note text-ink-body">{text}</p>
          </div>
          <div className="border-l-2 border-gold pl-[14px]">
            <h4 className="mb-[4px] font-mono text-label tracking-[.06em] text-ink-muted">
              {left.caption}
            </h4>
            {left.body}
          </div>
          <dl className="font-body text-note text-ink-body">
            {(
              [
                ['CONTEXT', context],
                ['TOOLS', tools],
                ['DECISION', decision],
                ['WHY', why],
              ] as const
            ).map(([term, fact]) => (
              <div
                key={term}
                className="grid grid-cols-[76px_minmax(0,1fr)] items-baseline gap-x-[8px] border-t border-ink-nav/18 py-[8px] last:pb-0"
              >
                <dt className="font-mono text-label font-medium text-gold">{term}</dt>
                <dd>{fact}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    />
  )
}

/**
 * The log: seven stops down three lanes. On a phone it is the lanes alone, beside
 * the two phones, and the picked stop's text comes with its page below.
 */
function Log() {
  const name = useId()
  const [step, setStep] = useState(0)
  return (
    <RouteDiagram
      routes={ROUTES}
      trail={TRAILS[step]}
      className="grid grid-cols-[auto_minmax(0,1fr)] grid-rows-[26px_repeat(7,minmax(54px,auto))] gap-x-[10px] [--lane:48px] [--pill:66px] @2xl:gap-x-[26px] @2xl:[--lane:56px] @2xl:[--pill:78px] @5xl:grid-cols-[auto_minmax(0,1fr)_316px] @5xl:gap-x-[30px] @6xl:grid-cols-[auto_minmax(0,1fr)_360px]"
    >
      <div className="col-start-1 row-start-1 ml-[calc((var(--pill)-var(--lane))/2)] grid grid-cols-[repeat(3,var(--lane))] pb-[8px] text-center font-mono text-label text-ink-muted">
        {LANES.map((lane) => (
          <span key={lane}>{lane}</span>
        ))}
      </div>
      <div aria-hidden="true" className="relative -z-20 col-start-1 row-span-7 row-start-2">
        {LANES.map((lane, i) => (
          <span
            key={lane}
            className="absolute inset-y-0 border-l border-ink-nav/22"
            style={{ left: `calc(var(--pill) / 2 + ${i} * var(--lane))` }}
          />
        ))}
      </div>

      <div role="radiogroup" aria-label="Stops on the way to release" className="contents">
        {STOPS.map(({ name: stop, hands: [first, last], text }, i) => (
          <label
            key={stop}
            className="group col-start-1 flex cursor-pointer items-center @2xl:col-end-3 @2xl:grid @2xl:grid-cols-subgrid @2xl:items-start"
            style={{ gridRow: i + 2 }}
          >
            <input
              type="radio"
              name={name}
              value={stop}
              checked={i === step}
              onChange={() => setStep(i)}
              aria-label={stop}
              aria-describedby={`${name}${stop}`}
              className="sr-only"
              data-umami-event={CONTROL_EVENT}
              data-umami-event-mode={stop.toLowerCase()}
            />
            <span
              aria-hidden="true"
              data-station={stop}
              className="flex h-[30px] items-center justify-center rounded-[3px] border border-gold/45 bg-card font-mono text-label font-medium text-gold group-hover:border-gold group-has-checked:border-gold group-has-checked:bg-gold group-has-checked:text-sheet group-has-focus-visible:outline-2 group-has-focus-visible:outline-offset-2 group-has-focus-visible:outline-gold @2xl:mt-[8px] @2xl:tracking-[.06em]"
              style={{
                marginLeft: `calc(${first} * var(--lane))`,
                width: `calc(var(--pill) + ${last - first} * var(--lane))`,
              }}
            >
              {stop}
            </span>
            <span
              id={`${name}${stop}`}
              className="hidden border-t border-ink-nav/18 py-[11px] font-body text-note text-ink-body group-has-checked:text-ink-bright @2xl:block"
            >
              {text}
            </span>
          </label>
        ))}
      </div>

      <div className="contents @2xl:col-start-1 @2xl:col-end-3 @2xl:mt-[28px] @2xl:grid @2xl:grid-cols-[150px_minmax(0,1fr)] @2xl:gap-x-[32px] @3xl:grid-cols-[310px_minmax(0,1fr)] @5xl:col-start-3 @5xl:col-end-4 @5xl:row-start-1 @5xl:row-end-9 @5xl:mt-0 @5xl:flex @5xl:flex-col @5xl:gap-y-[22px]">
        <Phones step={step} />
        <LogPage step={step} />
      </div>
    </RouteDiagram>
  )
}

interface Advice {
  stop: string
  does: string
  /** How Claude Code does it. */
  claude: string
  plate: SectionId
}

const ADVICE: ReadonlyArray<Advice> = [
  {
    stop: 'BRIEF',
    does: 'Say what you want, and how you’ll know it’s right.',
    claude: 'Not sure yet? Ask it to interview you, then write up a spec.',
    plate: 'plate-ii',
  },
  {
    stop: 'PLAN',
    does: 'Have it look before it changes anything.',
    claude: 'Plan mode reads and proposes, then waits for your yes.',
    plate: 'plate-v',
  },
  {
    stop: 'BUILD',
    does: 'Let it work on a copy.',
    claude: 'A worktree gives an agent its own set of the files, on its own branch.',
    plate: 'plate-vi',
  },
  {
    stop: 'TEST',
    does: 'Give it a check that says pass or fail.',
    claude: 'A hook can run your tests every time, whether or not the model thinks of it.',
    plate: 'plate-x',
  },
  {
    stop: 'REVIEW',
    does: 'Get a reader who didn’t write it.',
    claude: 'The /code-review command has a fresh subagent read the change.',
    plate: 'plate-xi',
  },
  {
    stop: 'APPROVE',
    does: 'Keep what you can’t take back for a person.',
    claude: 'Branch protection, a setting on GitHub, holds a merge until someone approves it.',
    plate: 'plate-v',
  },
  {
    stop: 'RELEASE',
    does: 'Look at the live thing, not at a report on it.',
    claude: 'A scheduled task can start by itself after each release, and look the site over.',
    plate: 'plate-vii',
  },
]

function AnyProject() {
  return (
    <div className="border-t border-gold/30 pt-[24px]">
      <PlateCaption className="mb-[6px]">THE SAME STOPS, FOR ANY PROJECT</PlateCaption>
      <p className="max-w-[76ch] font-body text-note text-ink-body">
        Take a stop out, and you lose what it catches. Here is what each one is for, how Claude Code
        does it, and the plate that explains more.
      </p>
      <ol className="mt-[14px] font-body text-note">
        {ADVICE.map(({ stop, does, claude, plate }) => (
          <li
            key={stop}
            className="grid gap-x-[24px] gap-y-[2px] border-t border-ink-nav/18 py-[12px] @2xl:grid-cols-[80px_minmax(0,1fr)] @5xl:grid-cols-[80px_250px_minmax(0,1fr)_206px] @5xl:items-baseline"
          >
            <h4 className="font-mono text-label font-medium tracking-[.06em] text-gold @2xl:row-span-3 @2xl:pt-[2px] @5xl:row-span-1 @5xl:pt-0">
              {stop}
            </h4>
            <p className="text-ink-bright">{does}</p>
            <p className="text-ink-body">{claude}</p>
            <p>
              <RouteLink
                to={plate}
                className="text-ink-soft underline decoration-gold/60 decoration-1 underline-offset-[4px] hover:decoration-gold"
              >
                {plateNumeral(plate)} · {getSectionById(plate).title.split(' — ')[1]}
              </RouteLink>
            </p>
          </li>
        ))}
      </ol>
    </div>
  )
}

/** Measured in a browser set to a phone 390 pixels wide, on builds from just before and just after. */
const MEASURED: ReadonlyArray<readonly [what: string, before: string, after: string]> = [
  ['Width the code was told', '835 px', '390 px'],
  ['Width of a sheet', '787 px', '374 px'],
  ['Sheets off the screen', '11 of 11', '0 of 11'],
  ['Smallest text', '5.5 px', '2.6 px'],
]

export function PlateXII() {
  return (
    <PlateSheet label="Plate XII — Shipping">
      <PlateTitleRow no="PLATE XII" title="The Ship’s Log" subject="SUBJECT · SHIPPING" />
      <PlateLede>
        This is one real change to this site, from the ask to the release. An agent did most of the
        work. Before any of it reached you, it had to pass a test that can’t be argued with, and a
        person had to say yes.
      </PlateLede>

      <Log />

      <AnyProject />

      <Sounding
        plate="plate-xii"
        teaser="One wrong width, what the repair left broken, and when seven stops are too many."
        example={{
          title: 'One wrong width',
          body: (
            <>
              <p>
                A phone’s browser can say how wide the page’s layout is, or how much of the page you
                can see. The second number grows when the browser zooms out to show a page that is
                too wide. The old code went by that one. So as soon as anything was too wide, the
                code was told that it had plenty of room.
              </p>
              <table className="w-full text-left">
                <thead className="font-mono text-label tracking-[.06em] text-ink-muted">
                  <tr>
                    <th scope="col" className="pb-[4px] font-normal">
                      ON A 390 PX PHONE
                    </th>
                    <th scope="col" className="pb-[4px] font-normal">
                      BEFORE
                    </th>
                    <th scope="col" className="pb-[4px] font-normal">
                      AFTER
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {MEASURED.map(([what, before, after]) => (
                    <tr key={what} className="border-t border-ink-nav/18">
                      <th scope="row" className="py-[7px] pr-[12px] font-normal">
                        {what}
                      </th>
                      <td className="py-[7px] pr-[12px] whitespace-nowrap">{before}</td>
                      <td className="py-[7px] whitespace-nowrap text-ink-bright">{after}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p>
                The last row is the catch. The repair made every sheet fit by shrinking it, and the
                text shrank too. The pull request owned up to that. The next one, live 41 minutes
                later, gave each plate a layout of its own for small screens, with no text under 12
                pixels.
              </p>
            </>
          ),
        }}
        tradeOff={{
          title: 'How many stops?',
          body: (
            <>
              <p>
                A typo doesn’t need all seven. Fix it, run the tests and look. At the other end is
                spec-driven development, where the whole job is written out first and agents build
                from that. Tools such as Kiro and GitHub’s Spec Kit work this way. On a small job,
                the paperwork can take longer to read than the code.
              </p>
              <p>
                Agents also make it easy to change a lot at once. In Google’s 2025 DORA report, more
                use of AI went with more changes shipped, and with more of them going wrong. Its
                advice is to work in small batches. Here the repair went out first, and the rebuild
                came after. Whatever else you drop, keep the test that can say no and the person who
                can.
              </p>
            </>
          ),
        }}
        figures="Nothing on this plate is made up. The code, the times and the tests are from pull request 25, which anyone can read. The times are in UTC, on December 29, 2026. The sizes were measured by building the site as it was just before and just after, and opening both in a browser set to a phone’s size. The two phones are drawn to that scale. The ask and the plan are told in short."
      />

      <PlateFooter left={<Reviewed plate="plate-xii" />} right="SIGNED OFF BY A PERSON" />
    </PlateSheet>
  )
}
