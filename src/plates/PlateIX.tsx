import { Fragment, useId, useState, type ReactNode } from 'react'
import { ChipGroup, ControlStrip } from '@/components/controls'
import {
  PlateSheet,
  PlateTitleRow,
  PlateLede,
  PlateCaption,
  PlateFooter,
} from '@/components/PlateSheet'
import type { Leg, Route } from '@/components/plotRoutes'
import { RouteDiagram } from '@/components/RouteDiagram'
import { Reviewed, Sounding } from '@/components/Sounding'
import type { AnalyticsEvent } from '@/analytics/events'

/**
 * Plate IX — The Harbor (Protocols).
 *
 * One tool call, from a ship (the app) in at the harbor gate to one of three
 * copies of a server, and home again. A switch redraws the trip for the MCP
 * release before July 2026 and the one after it, and a log steps through it.
 * What each side has to hold moves with the switch: into the server's drawer,
 * or onto the call. Below, MCP beside A2A: a tool, or another agent.
 */

type Copy = 'copy-1' | 'copy-2' | 'copy-3'
type Stop = 'model' | 'client' | 'gateway' | Copy | 'tables'

const COPIES: ReadonlyArray<{ id: Copy; name: string }> = [
  { id: 'copy-1', name: 'COPY 1' },
  { id: 'copy-2', name: 'COPY 2' },
  { id: 'copy-3', name: 'COPY 3' },
]

function legsOf(path: ReadonlyArray<Stop>): Leg[] {
  return path.slice(1).map((to, i) => ({ from: path[i], to }))
}

/** Out and home by way of one copy, past two others that are open to the call, or closed to it. */
function harborRoutes(by: Copy, others: 'open' | 'closed'): ReadonlyArray<Route> {
  const way: ReadonlyArray<Stop> = ['model', 'client', 'gateway', by, 'tables']
  const home = legsOf([...way].reverse()).map((leg): Route => ({ ...leg, kind: 'return' }))
  const rest = COPIES.filter(({ id }) => id !== by)
    .flatMap(({ id }) => legsOf(['gateway', id, 'tables']))
    .map((leg): Route => (others === 'closed' ? { ...leg, kind: 'idle' } : leg))
  return [...rest, ...legsOf(way), ...home]
}

interface Step {
  name: string
  /** The first step of a new part of the trip says which. */
  part?: string
  /** The way this step goes. It ends where the light does. */
  path: ReadonlyArray<Stop>
  text: string
}

/** One line of what a call, or a server, holds. */
interface Paper {
  name: string
  value: string
  /** The three that changed hands in July 2026. */
  moved?: boolean
}

interface Release {
  gist: string
  /** The copy that opens a session, and the step it does so. */
  session?: { copy: Copy; since: number }
  routes: ReadonlyArray<Route>
  steps: ReadonlyArray<Step>
  label: ReadonlyArray<Paper>
  inside: ReadonlyArray<Paper>
  kept: ReadonlyArray<Paper>
}

// illustrative — a made-up app, port, session and set of tide times
const SESSION = '7f3a'
const ASK = 'The model writes a call: tide_times, for Wrenport, today. The app can ask you first.'
const CALL: ReadonlyArray<Paper> = [
  { name: 'tool', value: 'tide_times' },
  { name: 'inputs', value: 'Wrenport, today' },
]
const papers = (version: string): ReadonlyArray<Paper> => [
  { name: 'version', value: version, moved: true },
  { name: 'who is asking', value: 'harbor-app', moved: true },
  { name: 'what it can do', value: 'show you a form', moved: true },
]

const RELEASES = {
  'nov-2025': {
    gist: 'The client checks in first, and one copy of the server remembers it.',
    session: { copy: 'copy-2', since: 1 },
    routes: harborRoutes('copy-2', 'closed'),
    steps: [
      {
        name: 'CHECK IN',
        part: 'THE APP CONNECTS',
        path: ['client', 'gateway', 'copy-2'],
        text: 'Before anything else, the client says which version it speaks, who it is and what it can do.',
      },
      {
        name: 'SESSION',
        path: ['copy-2', 'gateway', 'client'],
        text: `Copy 2 writes that down, files it under a session id, ${SESSION}, and sends the id back.`,
      },
      {
        name: 'ASK',
        part: 'THE MODEL NEEDS A TOOL',
        path: ['model', 'client'],
        text: ASK,
      },
      {
        name: 'SEND',
        path: ['client', 'gateway'],
        text: 'The client puts the session id on the call. The rest is already at copy 2.',
      },
      {
        name: 'LOOK UP',
        path: ['gateway', 'copy-2', 'tables'],
        text: 'Only copy 2 knows that id, so the gateway has to send the call there. Copy 2 looks up the times.',
      },
      {
        name: 'ANSWER',
        path: ['tables', 'copy-2', 'gateway', 'client', 'model'],
        text: 'High water at 06:10 and 18:35. If copy 2 restarts now, the session is lost and the client checks in again.',
      },
    ],
    label: [
      { name: 'MCP-Protocol-Version', value: '2025-11-25' },
      { name: 'MCP-Session-Id', value: SESSION },
    ],
    inside: CALL,
    kept: papers('2025-11-25'),
  },
  'jul-2026': {
    gist: 'No check-in and no session. Every call carries its own papers.',
    routes: harborRoutes('copy-3', 'open'),
    steps: [
      {
        name: 'ASK',
        part: 'THE MODEL NEEDS A TOOL',
        path: ['model', 'client'],
        text: ASK,
      },
      {
        name: 'SEND',
        path: ['client', 'gateway'],
        text: 'The client adds its papers: which version it speaks, who it is and what it can do. Then the call goes straight out.',
      },
      {
        name: 'ANY COPY',
        path: ['gateway', 'copy-3'],
        text: 'The gateway reads the label, not the contents, and can pick any copy it likes.',
      },
      {
        name: 'LOOK UP',
        path: ['copy-3', 'tables'],
        text: 'Everything copy 3 needs to know is on the call, so it looks up the times.',
      },
      {
        name: 'ANSWER',
        path: ['tables', 'copy-3', 'gateway', 'client', 'model'],
        text: 'High water at 06:10 and 18:35. The app hands that to the model, and copy 3 keeps nothing.',
      },
      {
        name: 'CALL AGAIN',
        part: 'THE NEXT CALL',
        path: ['model', 'client', 'gateway', 'copy-1'],
        text: 'This one lands at copy 1, which has never met this client and doesn’t need to.',
      },
    ],
    label: [
      { name: 'MCP-Protocol-Version', value: '2026-07-28' },
      { name: 'Mcp-Method', value: 'tools/call' },
      { name: 'Mcp-Name', value: 'tide_times' },
    ],
    inside: [...CALL, ...papers('2026-07-28')],
    kept: [],
  },
} satisfies Record<string, Release>

type ReleaseId = keyof typeof RELEASES
const RELEASE_IDS: ReadonlyArray<ReleaseId> = ['nov-2025', 'jul-2026']
const releaseOf = (id: ReleaseId): Release => RELEASES[id]

const CONTROL_EVENT: AnalyticsEvent = 'cta-plate-control'

/** Everything that swaps with the release shares one cell, so switching never moves the page. */
function Either({
  shown,
  className = '',
  children,
}: {
  shown: ReleaseId
  className?: string
  children: (release: Release, id: ReleaseId) => ReactNode
}) {
  return (
    <div className="grid">
      {RELEASE_IDS.map((id) => (
        <div
          key={id}
          className={`col-start-1 row-start-1 ${className} ${id === shown ? '' : 'invisible'}`}
        >
          {children(releaseOf(id), id)}
        </div>
      ))}
    </div>
  )
}

/** Which way a ship points. The harbor lies below it on a phone, and to its right on a wide sheet. */
const HEADINGS = {
  right:
    'inset-y-0 left-0 right-[16px] rounded-l-[10px] border-r-0 after:-inset-y-px after:left-full after:w-[16px] after:bow-right',
  left: 'inset-y-0 right-0 left-[16px] rounded-r-[10px] border-l-0 after:-inset-y-px after:right-full after:w-[16px] after:bow-left',
  harbor:
    'inset-0 rounded-t-[12px] border-b-0 after:-inset-x-px after:top-full after:h-[32px] after:bow-down @6xl:rounded-tr-none @6xl:rounded-bl-[12px] @6xl:border-r-0 @6xl:border-b @6xl:after:inset-x-auto @6xl:after:-inset-y-px @6xl:after:left-full @6xl:after:h-auto @6xl:after:w-[44px] @6xl:after:bow-right',
} as const

/** A ship seen from above. It floats under the routes, which leave it over the bow. */
function Hull({ heading }: { heading: keyof typeof HEADINGS }) {
  return (
    <span
      aria-hidden="true"
      className={`absolute -z-20 border border-gold bg-sheet after:absolute ${HEADINGS[heading]}`}
    />
  )
}

const PLAIN = 'border-gold/35 bg-card'
/** Opaque, like every station: the tint is laid over the card color. */
const LIT = 'border-gold bg-card bg-linear-to-b from-gold/14 to-gold/14 outline outline-gold'

interface StationProps {
  id: Stop
  name: string
  /** Where the light is now. */
  at: Stop
  className?: string
  children?: ReactNode
}

function Station({ id, name, at, className = '', children }: StationProps) {
  const lit = id === at
  return (
    <div
      data-station={id}
      aria-current={lit ? 'step' : undefined}
      className={`rounded-[3px] border px-[6px] py-[7px] text-center @6xl:py-[11px] ${lit ? LIT : PLAIN} ${className}`}
    >
      <h3 className="font-mono text-label font-medium tracking-[.06em] text-gold">{name}</h3>
      {children}
    </div>
  )
}

const GLOSS = 'font-body text-note text-ink-body'

/** One arm of the breakwater, with the gate at its end. */
function Breakwater({ className }: { className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`flex-1 border border-gold bg-sheet ${className} h-[9px] @6xl:h-auto @6xl:w-[9px]`}
    />
  )
}

/** The trip over open water: ship, gate, and a quay with three copies of one server. */
function HarborChart({ release, step }: { release: Release; step: number }) {
  const { path } = release.steps[step]
  const at = path[path.length - 1]
  const inSession = release.session !== undefined && step >= release.session.since
  return (
    <RouteDiagram
      routes={release.routes}
      trail={legsOf(path)}
      className="flex h-full flex-col items-center justify-between gap-y-[34px] rounded-[3px] border border-gold/30 bg-blue/10 @6xl:flex-row @6xl:gap-0"
    >
      <div className="relative mt-[16px] mb-[24px] w-[206px] px-[12px] pt-[8px] pb-[10px] @6xl:my-0 @6xl:ml-[22px] @6xl:w-auto @6xl:px-[16px] @6xl:pt-[12px] @6xl:pb-[22px]">
        <Hull heading="harbor" />
        <p className="mb-[7px] text-center font-mono text-label font-medium tracking-[.14em] text-ink-bright @6xl:mb-[10px] @6xl:text-left">
          YOUR APP
        </p>
        <div className="flex flex-col gap-[28px] @6xl:flex-row @6xl:gap-[46px]">
          <Station id="model" name="MODEL" at={at} className="@6xl:w-[118px]">
            <p className={GLOSS}>Writes the call</p>
          </Station>
          <Station id="client" name="CLIENT" at={at} className="@6xl:w-[118px]">
            <p className={GLOSS}>Takes it there</p>
          </Station>
        </div>
      </div>

      <div className="flex items-center gap-[10px] self-stretch @6xl:ml-[30px] @6xl:flex-col">
        <Breakwater className="rounded-r-full border-l-0 @6xl:rounded-r-none @6xl:rounded-b-full @6xl:border-t-0 @6xl:border-l" />
        <Station id="gateway" name="GATEWAY" at={at} className="w-[150px] @6xl:w-[132px]">
          <span className={`grid ${GLOSS}`}>
            <span className={`col-start-1 row-start-1 ${inSession ? 'invisible' : ''}`}>
              Picks any copy
            </span>
            <span className={`col-start-1 row-start-1 ${inSession ? '' : 'invisible'}`}>
              Must find copy 2
            </span>
          </span>
        </Station>
        <Breakwater className="rounded-l-full border-r-0 @6xl:rounded-l-none @6xl:rounded-t-full @6xl:border-r @6xl:border-b-0" />
      </div>

      <div className="relative flex flex-col items-center gap-[34px] self-stretch px-[12px] pb-[14px] @6xl:flex-row @6xl:gap-[84px] @6xl:py-[22px] @6xl:pr-[22px] @6xl:pl-0">
        {/* The land starts partway along the berths, which reach out over the water. */}
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-[18px] bottom-0 -z-20 border-t border-gold bg-sheet @6xl:inset-y-0 @6xl:right-0 @6xl:left-[24px] @6xl:border-t-0 @6xl:border-l"
        />
        <span
          aria-hidden="true"
          className="waterlines absolute inset-x-0 -top-[2px] -z-20 h-[20px] [--offshore:0deg] @6xl:inset-x-auto @6xl:inset-y-0 @6xl:left-[4px] @6xl:h-auto @6xl:w-[20px] @6xl:[--offshore:270deg]"
        />
        <div className="grid w-full grid-cols-3 gap-[8px] @6xl:w-[142px] @6xl:grid-cols-1 @6xl:gap-[16px]">
          {COPIES.map(({ id, name }) => {
            const holds = inSession && release.session?.copy === id
            return (
              <Station key={id} id={id} name={name} at={at} className="px-[4px]">
                <p
                  className={`mt-[2px] rounded-[2px] font-mono text-label ${
                    holds ? 'bg-gold font-medium text-sheet' : 'text-ink-muted'
                  }`}
                >
                  {holds ? (
                    <>
                      <span className="hidden @6xl:inline">SESSION </span>
                      {SESSION}
                    </>
                  ) : (
                    'NO SESSION'
                  )}
                </p>
              </Station>
            )
          })}
        </div>
        <Station id="tables" name="TIDE TABLES" at={at} className="@6xl:w-[124px]">
          <p className={GLOSS}>Hold the times</p>
        </Station>
        <p className="-mt-[20px] font-mono text-label tracking-[.1em] whitespace-nowrap text-ink-muted @6xl:absolute @6xl:top-[14px] @6xl:right-[16px] @6xl:mt-0">
          ONE SERVER, THREE COPIES
        </p>
      </div>
    </RouteDiagram>
  )
}

interface CallLogProps {
  release: Release
  step: number
  onPick: (step: number) => void
}

/**
 * The trip as radio buttons. On a phone they are six numbers in a row over the
 * picked step's text, so the chart stays in view. From a tablet up, they are a log.
 */
function CallLog({ release, step, onPick }: CallLogProps) {
  const id = useId()
  return (
    <div
      role="radiogroup"
      aria-label="Step through the call"
      className="relative isolate grid grid-cols-6 gap-y-[4px] @2xl:grid-cols-1 @2xl:gap-y-[2px]"
    >
      <span
        aria-hidden="true"
        className="absolute inset-x-[8%] top-[22px] -z-10 border-t border-gold/35 @2xl:hidden"
      />
      {release.steps.map(({ name, part, text }, i) => (
        <Fragment key={name}>
          {part && (
            <p
              className={`hidden font-mono text-label tracking-[.1em] text-ink-muted @2xl:block ${
                i > 0 ? 'mt-[10px] border-t border-ink-nav/18 pt-[10px]' : ''
              }`}
            >
              {part}
            </p>
          )}
          <label className="group contents cursor-pointer @2xl:grid @2xl:grid-cols-[24px_minmax(0,1fr)] @2xl:gap-x-[12px] @2xl:rounded-[2px] @2xl:p-[6px] @2xl:hover:bg-gold/5 @2xl:has-checked:bg-gold/10 @2xl:has-focus-visible:outline-2 @2xl:has-focus-visible:outline-gold">
            <input
              type="radio"
              name={id}
              value={i}
              checked={i === step}
              onChange={() => onPick(i)}
              aria-label={`${i + 1}. ${name}`}
              aria-describedby={`${id}${i}`}
              className="sr-only"
              data-umami-event={CONTROL_EVENT}
              data-umami-event-mode={`step ${i + 1}`}
            />
            <span
              aria-hidden="true"
              className="row-start-1 flex h-[44px] cursor-pointer items-center justify-center @2xl:h-[24px]"
            >
              <span className="flex h-[34px] w-[34px] items-center justify-center rounded-full border-[1.5px] border-gold bg-sheet font-mono text-label font-medium text-gold group-has-checked:bg-gold group-has-checked:text-sheet group-has-focus-visible:outline-2 group-has-focus-visible:outline-offset-2 group-has-focus-visible:outline-gold @2xl:h-[24px] @2xl:w-[24px] @2xl:group-has-focus-visible:outline-0">
                {i + 1}
              </span>
            </span>
            <span className="invisible col-span-full col-start-1 row-start-2 group-has-checked:[visibility:inherit] @2xl:[visibility:inherit] @2xl:col-start-2 @2xl:row-start-1 @5xl:grid @5xl:grid-cols-[92px_minmax(0,1fr)] @5xl:gap-x-[10px]">
              <span className="block pt-[2px] font-mono text-label font-medium tracking-[.06em] text-gold">
                {name}
              </span>
              <span
                id={`${id}${i}`}
                className="block font-body text-note text-ink-body group-has-checked:text-ink-bright"
              >
                {text}
              </span>
            </span>
          </label>
        </Fragment>
      ))}
    </div>
  )
}

function Papers({ caption, items }: { caption?: string; items: ReadonlyArray<Paper> }) {
  return (
    <div>
      {caption && (
        <h4 className="mb-[4px] font-mono text-label tracking-[.1em] text-ink-muted">{caption}</h4>
      )}
      <dl className="flex flex-col gap-[3px]">
        {items.map(({ name, value, moved = false }) => (
          <div
            key={name}
            className={`-mx-[6px] flex flex-wrap justify-between gap-x-[14px] rounded-[2px] px-[6px] py-[2px] font-mono text-label ${
              moved ? 'bg-gold/14' : ''
            }`}
          >
            <dt className={moved ? 'font-medium text-gold' : 'text-ink-body'}>{name}</dt>
            <dd className="text-ink-bright">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

/** Where the papers are: on the call, or in the server's drawer. */
function WhoHoldsWhat({ release }: { release: Release }) {
  return (
    <div className="grid h-full gap-[18px] @2xl:grid-cols-2 @6xl:grid-cols-1 @6xl:content-start">
      <div>
        <PlateCaption className="mb-[8px]">THE CALL CARRIES</PlateCaption>
        <div className="divide-y divide-gold/30 rounded-[3px] border border-gold/45 bg-card *:px-[14px] *:py-[10px]">
          <Papers caption="ON THE LABEL" items={release.label} />
          <Papers caption="INSIDE" items={release.inside} />
        </div>
      </div>
      <div>
        <PlateCaption className="mb-[8px]">THE SERVER REMEMBERS</PlateCaption>
        <div className="rounded-[3px] border border-dashed border-gold/45 px-[14px] py-[10px]">
          {release.kept.length > 0 ? (
            <Papers caption={`AT COPY 2, UNDER ${SESSION}`} items={release.kept} />
          ) : (
            <p className="font-body text-note text-ink-body">Nothing about this client.</p>
          )}
        </div>
      </div>
    </div>
  )
}

const NOTES: ReadonlyArray<{ heading: string; body: ReactNode }> = [
  {
    heading: 'WHY IT CHANGED',
    body: 'A server could choose to keep a session, and that tied each app to one copy of it. The gateway had to keep sending the app back there, or the copies had to share their notes. Now any copy will do.',
  },
  {
    heading: 'WHEN IT MUST REMEMBER',
    body: 'Some things have to last from one call to the next, such as a basket. Now the tool gives the model a number for the basket, and the model puts that number on its next call.',
  },
  {
    heading: 'MIND WHAT COMES BACK',
    body: 'A result goes into the model’s context, and text from outside can hide orders in it. Connect only the servers you trust, and keep a person able to refuse a call.',
  },
  {
    heading: 'IN CLAUDE CODE',
    body: 'Add a server with claude mcp add. It can be far away, or a program on your own computer, with no gateway at all. Claude Code speaks both releases, and asks each server whether it knows the new one.',
  },
]

const THERE_AND_BACK: ReadonlyArray<Route> = [
  { from: 'agent', to: 'other' },
  { from: 'other', to: 'agent', kind: 'return' },
]

interface Protocol {
  name: string
  /** What goes out, and what comes back. */
  trade: readonly [out: string, back: string]
  other: string
  /** Another agent is a ship of its own. A tool waits on shore. */
  afloat: boolean
  facts: ReadonlyArray<readonly [term: string, text: string]>
}

const PROTOCOLS: ReadonlyArray<Protocol> = [
  {
    name: 'MCP, to a tool',
    trade: ['CALL', 'RESULT'],
    other: 'TIDE SERVER',
    afloat: false,
    facts: [
      ['SHOWS', 'Every tool it has, and the inputs each one takes.'],
      ['SEND', 'The name of a tool and its inputs: tide_times, Wrenport, today.'],
      ['THEN', 'It does that one thing, and answers.'],
      ['FITS', 'Files, databases, search: anything with a set way to ask.'],
    ],
  },
  {
    name: 'A2A, to another agent',
    trade: ['GOAL', 'UPDATES'],
    other: 'PILOT AGENT',
    afloat: true,
    facts: [
      ['SHOWS', 'A card that says what it can do. How it does it stays out of sight.'],
      ['SEND', 'A goal, in words: “Bring us in before dark.”'],
      [
        'THEN',
        'It picks its own steps. You can follow the task, and it may stop to ask you something.',
      ],
      ['FITS', 'Work that belongs to someone else, who has an agent for it.'],
    ],
  },
]

const SHIP = 'relative w-[84px] flex-none py-[16px] @2xl:w-[128px]'

function Meeting({ protocol: { name, trade, other, afloat, facts } }: { protocol: Protocol }) {
  return (
    <div className="flex flex-col gap-[16px]">
      <h4 className="font-display text-[19px] leading-[1.35] font-medium text-ink-bright">
        {name}
      </h4>
      <RouteDiagram
        routes={THERE_AND_BACK}
        className="flex h-[112px] items-center justify-between rounded-[3px] border border-gold/30 bg-blue/10 text-center font-mono text-label font-medium tracking-[.06em] text-ink-bright"
      >
        <div data-station="agent" className={`ml-[8px] pr-[16px] @xs:ml-[14px] ${SHIP}`}>
          <Hull heading="right" />
          YOUR AGENT
        </div>
        <div className="flex flex-col gap-[24px] font-normal text-ink-muted">
          {trade.map((word) => (
            <span key={word}>{word}</span>
          ))}
        </div>
        {afloat ? (
          <div data-station="other" className={`mr-[8px] pl-[16px] @xs:mr-[14px] ${SHIP}`}>
            <Hull heading="left" />
            {other}
          </div>
        ) : (
          <div
            data-station="other"
            className="relative flex w-[76px] flex-none items-center justify-center self-stretch border-l border-gold bg-sheet @2xl:w-[124px]"
          >
            <span
              aria-hidden="true"
              className="waterlines absolute inset-y-0 right-full -z-20 w-[20px] [--offshore:270deg]"
            />
            {other}
          </div>
        )}
      </RouteDiagram>
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-[18px] gap-y-[8px] font-body text-note text-ink-body">
        {facts.map(([term, text]) => (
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

/** The sounding's worked example: a server that needs to know something first. */
const QUESTION = [
  { step: 'CALL 7', text: 'book_berth, for Wrenport, tonight.' },
  {
    step: 'SERVER',
    text: '“I need something first.” Back come a question, “How long is your boat?”, and a sealed note to itself. Call 7 is over.',
  },
  { step: 'YOU', text: 'The app shows the question as a small form. You type 11 meters.' },
  {
    step: 'CALL 8',
    text: 'book_berth again, with your answer, and the note sent back unopened.',
  },
  { step: 'SERVER', text: '“Berth 14 is yours tonight.”' },
]

export function PlateIX() {
  const [shown, setShown] = useState<ReleaseId>('jul-2026')
  const [step, setStep] = useState(0)

  const pickRelease = (id: ReleaseId) => {
    setShown(id)
    setStep(0)
  }

  return (
    <PlateSheet label="Plate IX — Protocols">
      <PlateTitleRow no="PLATE IX" title="The Harbor" subject="SUBJECT · PROTOCOLS" />
      <PlateLede>
        A model can only write text, so something else has to carry out its tool calls. The Model
        Context Protocol, MCP, is a shared set of rules for that trip, so one server can work with
        many apps. Its release of July 2026 changed how the trip starts.
      </PlateLede>

      <ControlStrip>
        <ChipGroup
          label="MCP RELEASE"
          options={[
            { value: 'nov-2025', label: 'NOV 2025' },
            { value: 'jul-2026', label: 'JULY 2026' },
          ]}
          value={shown}
          onChange={pickRelease}
          event={CONTROL_EVENT}
        />
        <Either shown={shown}>
          {({ gist }) => (
            <p className="font-body text-note text-ink-bright @2xl:text-center">{gist}</p>
          )}
        </Either>
      </ControlStrip>

      <div className="grid gap-x-[32px] gap-y-[24px] @2xl:grid-cols-[270px_minmax(0,1fr)] @3xl:grid-cols-[320px_minmax(0,1fr)] @6xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] @6xl:gap-x-[48px]">
        <div className="@6xl:col-span-2">
          <HarborChart release={releaseOf(shown)} step={step} />
        </div>
        <Either shown={shown}>
          {(release, id) => (
            <CallLog release={release} step={id === shown ? step : 0} onPick={setStep} />
          )}
        </Either>
        <div className="@2xl:col-span-2 @6xl:col-span-1">
          <Either shown={shown}>{(release) => <WhoHoldsWhat release={release} />}</Either>
        </div>
      </div>

      <div className="grid gap-x-[32px] gap-y-[20px] border-t border-gold/30 pt-[22px] @2xl:grid-cols-2 @5xl:grid-cols-4">
        {NOTES.map(({ heading, body }) => (
          <div key={heading}>
            <PlateCaption className="mb-[7px]">{heading}</PlateCaption>
            <p className="font-body text-note text-ink-body">{body}</p>
          </div>
        ))}
      </div>

      <div className="border-t border-gold/30 pt-[24px]">
        <PlateCaption className="mb-[6px]">A TOOL, OR ANOTHER AGENT</PlateCaption>
        <p className="mb-[20px] max-w-[76ch] font-body text-note text-ink-body">
          MCP joins an agent to a tool. A2A, short for Agent2Agent, joins it to another agent. What
          differs is who decides how the work gets done. They fit together: agents talk over A2A,
          and each one reaches its own tools over MCP.
        </p>
        <div className="grid gap-x-[56px] gap-y-[34px] @3xl:grid-cols-2">
          {PROTOCOLS.map((protocol) => (
            <Meeting key={protocol.name} protocol={protocol} />
          ))}
        </div>
      </div>

      <Sounding
        plate="plate-ix"
        teaser="What happens when a server has a question, and when a plain command beats a server."
        example={{
          title: 'A question in the middle of a call',
          body: (
            <>
              <p>
                You ask for a berth tonight, and the server can’t book one without something only
                you know:
              </p>
              <dl className="divide-y divide-ink-nav/18 border-y border-ink-nav/18">
                {QUESTION.map(({ step, text }, i) => (
                  <div
                    key={i}
                    className="grid gap-x-[24px] py-[9px] @2xl:grid-cols-[90px_minmax(0,1fr)]"
                  >
                    <dt className="pt-[2px] font-mono text-label font-medium tracking-[.08em] text-ink-muted">
                      {step}
                    </dt>
                    <dd>{text}</dd>
                  </div>
                ))}
              </dl>
              <p>
                Call 8 may land at a copy that has never heard of you. That’s fine: the note says
                where things stood. In the 2025 release the server asked its question while call 7
                was still open, and had to hold on to that call until you answered.
              </p>
            </>
          ),
        }}
        tradeOff={{
          title: 'A server, or a plain command',
          body: (
            <>
              <p>
                Some systems already have a command-line tool. An agent that can run commands can
                use it as it is, and that is usually the easiest way in. A server is for the rest:
                systems with no such tool, or apps that can’t run commands.
              </p>
              <p>
                Every server you connect also takes up room in the context window. It costs the most
                when an app loads the full description of every tool at the start. Claude Code loads
                only their names and the server’s instructions, then looks a tool up when it needs
                one.
              </p>
            </>
          ),
        }}
        figures="The app, Wrenport, its tide times, the session id, the berth and the three copies are made up. The header names, the release dates and what a call carries come from the two releases of the MCP specification."
      />

      <PlateFooter left={<Reviewed plate="plate-ix" />} right="ONE CALL, THERE AND BACK" />
    </PlateSheet>
  )
}
