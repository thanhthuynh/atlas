import { useState, type ReactNode } from 'react'
import { ControlStrip, Dial } from '@/components/controls'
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

/**
 * Plate VII — The Circuit (Loops).
 *
 * The loop around Plate V's loop, for work that outlasts one context window.
 * A dial picks a session. Inside the dashed frame is what that session does in
 * its fresh window; the disk outside it holds the only things that carry over.
 * Below: what starts a lap, what stops the loop, and the smaller loops inside.
 */

// illustrative — a made-up build, not a transcript
const FEATURES = ['Import contacts', 'Search by name', 'Merge duplicates', 'Export to a file']

interface Session {
  /** The one thing it picks: an index into FEATURES. */
  picks: number
  work: string
  check: string
  passes: boolean
  /** What it writes down, which is what the next session reads. */
  note: string
}

const SESSIONS: ReadonlyArray<Session> = [
  {
    picks: 0,
    work: 'Adds a way to load a contacts file.',
    check: 'Loads a file of 200 people. All there.',
    passes: true,
    note: 'Import works. Next: search.',
  },
  {
    picks: 1,
    work: 'Adds a search box above the list.',
    check: 'Types “ana”. Finds Ana and Juliana.',
    passes: true,
    note: 'Search works. Next: merge.',
  },
  {
    picks: 2,
    work: 'Adds a button that joins two entries.',
    check: 'Merges two Anas. One phone number is gone.',
    passes: false,
    note: 'Merge lost a phone number. Took it back out.',
  },
  {
    picks: 2,
    work: 'Adds it again, keeping both numbers.',
    check: 'Merges two Anas. Both numbers are there.',
    passes: true,
    note: 'Merge works. Next: export.',
  },
  {
    picks: 3,
    work: 'Adds a button that saves the list.',
    check: 'Saves all 199 and loads them back. None missing.',
    passes: true,
    note: 'Export works. Nothing left on the list.',
  },
]

/** The steps of one session, each with its text for every session. */
const STEPS = [
  {
    id: 'read',
    heading: 'READ THE NOTES',
    texts: ['No notes yet. Four things on the list.', ...SESSIONS.map(({ note }) => note)],
  },
  {
    id: 'pick',
    heading: 'PICK ONE THING',
    texts: SESSIONS.map(({ picks }, i) => {
      const again = i > 0 && SESSIONS[i - 1].picks === picks
      return again ? `${FEATURES[picks]}, again.` : `${FEATURES[picks]}.`
    }),
  },
  { id: 'work', heading: 'DO IT', texts: SESSIONS.map(({ work }) => work) },
  { id: 'check', heading: 'CHECK IT', texts: SESSIONS.map(({ check }) => check) },
  { id: 'write', heading: 'WRITE IT DOWN', texts: SESSIONS.map(({ note }) => note) },
]

/** One lap: off the disk, through the session's steps, and back to the disk. */
const LAP = ['disk', ...STEPS.map(({ id }) => id)]
const ROUTES: ReadonlyArray<Route> = LAP.map((from, i) => ({ from, to: LAP[(i + 1) % LAP.length] }))

/** Whether a feature has passed its check by the end of a session. */
const isDone = (feature: number, session: number) =>
  SESSIONS.slice(0, session + 1).some(({ picks, passes }) => passes && picks === feature)

const DONE_MARK = 'bg-gold'
const OPEN_MARK = 'border-[1.5px] border-gold'

function Mark({ done, className = '' }: { done: boolean; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block h-[9px] w-[9px] flex-none rotate-45 ${done ? DONE_MARK : OPEN_MARK} ${className}`}
    />
  )
}

/** What one step did in the session on the dial, with room held for its longest text. */
function StepCard({ step, session }: { step: (typeof STEPS)[number]; session: number }) {
  const { passes } = SESSIONS[session]
  return (
    <div
      data-station={step.id}
      className="rounded-[3px] border border-gold/35 bg-card px-[12px] py-[10px] @5xl:py-[14px]"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-[8px]">
        <h3 className="font-mono text-label font-medium tracking-[.06em] whitespace-nowrap text-gold">
          {step.heading}
        </h3>
        {step.id === 'check' && (
          <span className="flex items-baseline gap-x-[7px] font-mono text-label font-medium text-ink-bright">
            <Mark done={passes} />
            {passes ? 'PASSES' : 'FAILS'}
          </span>
        )}
      </div>
      <div className="mt-[2px] grid font-body text-note text-ink-body @5xl:mt-[6px]">
        {step.texts.slice(0, SESSIONS.length).map((text, i) => (
          <p key={i} className={`col-start-1 row-start-1 ${i === session ? '' : 'invisible'}`}>
            {text}
          </p>
        ))}
      </div>
    </div>
  )
}

const SUBHEAD = 'mb-[6px] font-mono text-label tracking-[.1em] text-ink-muted'

/** The files as the session on the dial leaves them. */
function Disk({ session }: { session: number }) {
  const done = FEATURES.filter((_, feature) => isDone(feature, session)).length
  const finished = done === FEATURES.length
  return (
    <div
      data-station="disk"
      className="flex flex-col gap-[18px] rounded-[3px] border border-gold/45 bg-card px-[14px] py-[16px] @2xl:px-[20px] @5xl:grid @5xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.25fr)] @5xl:grid-rows-[1fr_auto] @5xl:gap-x-[44px] @5xl:py-[22px]"
    >
      <div>
        <PlateCaption className="mb-[6px]">KEPT ON DISK</PlateCaption>
        <p className="font-body text-note text-ink-body">
          A new session remembers nothing. It starts from the code, this list and these notes.
        </p>
      </div>
      <div className="@5xl:row-span-2">
        <h4 className={SUBHEAD}>THE LIST</h4>
        <ul className="font-body text-note">
          {FEATURES.map((feature, i) => (
            <li key={feature} className="flex items-baseline gap-x-[12px] py-[3px] text-ink-body">
              <Mark done={isDone(i, session)} />
              <span className="flex-1">{feature}</span>
              <span className="font-mono text-label text-ink-muted">
                {isDone(i, session) ? 'WORKS' : 'NOT YET'}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div className="@5xl:row-span-2">
        <h4 className={SUBHEAD}>THE NOTES</h4>
        <ol className="font-body text-note">
          {SESSIONS.map(({ note }, i) => (
            <li
              key={note}
              aria-hidden={i > session}
              className={`-mx-[8px] grid grid-cols-[14px_minmax(0,1fr)] items-baseline gap-x-[10px] rounded-[2px] px-[8px] py-[3px] ${
                i === session ? 'bg-gold/10 text-ink-bright' : 'text-ink-body'
              }`}
            >
              <span
                className={`font-mono text-label font-medium ${i > session ? 'text-ink-faint' : 'text-gold'}`}
              >
                {i + 1}
              </span>
              {/* A line not written yet is blank, but keeps its place. */}
              <span className={i > session ? 'invisible' : ''}>{note}</span>
            </li>
          ))}
        </ol>
      </div>
      <p className="mt-auto flex flex-col items-start gap-y-[4px] border-t border-ink-nav/18 pt-[12px] font-body text-note text-ink-bright @5xl:col-start-1 @5xl:row-start-2">
        <span
          className={`rounded-[2px] border border-gold px-[8px] py-[1px] font-mono text-label font-medium ${
            finished ? 'bg-gold text-sheet' : 'text-gold'
          }`}
        >
          {done} OF {FEATURES.length} DONE
        </span>
        {finished ? 'So the loop stops.' : 'So another session starts.'}
      </p>
    </div>
  )
}

/** One lap per session: down through a fresh window, and back by way of the disk. */
function CircuitDiagram({ session, lap }: { session: number; lap: number }) {
  return (
    <RouteDiagram
      routes={ROUTES}
      lap={lap}
      className="grid gap-y-[36px] pt-[10px] pl-[26px] @2xl:grid-cols-2 @2xl:gap-x-[56px] @2xl:pl-0 @5xl:grid-cols-1 @5xl:gap-y-[46px]"
    >
      <div className="relative flex flex-col gap-[24px] rounded-[3px] border border-dashed border-gold/55 px-[10px] pt-[24px] pb-[16px] @2xl:px-[14px] @5xl:grid @5xl:grid-cols-5 @5xl:gap-[30px] @5xl:pt-[28px] @5xl:pb-[22px]">
        <p className="absolute top-0 left-1/2 -translate-1/2 bg-sheet px-[10px] font-mono text-label font-medium tracking-[.04em] whitespace-nowrap text-gold @xs:tracking-[.1em]">
          SESSION {session + 1}, A FRESH WINDOW
        </p>
        {STEPS.map((step) => (
          <StepCard key={step.id} step={step} session={session} />
        ))}
      </div>
      <Disk session={session} />
    </RouteDiagram>
  )
}

const STARTS = [
  { term: 'You', gloss: 'You read the result and ask for the next thing.' },
  {
    term: 'A goal',
    gloss: 'The agent goes again until a condition holds. In Claude Code, that is /goal.',
  },
  {
    term: 'A clock',
    gloss:
      'It runs every so often. In Claude Code, /loop does this on your computer and /schedule in the cloud.',
  },
  {
    term: 'An event',
    gloss: 'A failed build or a new bug report sets it off, with nobody at the keyboard.',
  },
]

const STOPS = [
  { term: 'The goal is met', gloss: 'A check shows it. The agent’s word is not enough.' },
  { term: 'A limit runs out', gloss: 'On laps, time or money. Set one before you walk away.' },
  {
    term: 'It is stuck',
    gloss: 'The same check keeps failing, or the next choice is one only you can make.',
  },
]

const TERM = 'font-display text-[17px] leading-[1.35] font-medium text-ink-bright'

interface TermsProps {
  caption: string
  items: ReadonlyArray<{ term: string; gloss: string }>
}

function Terms({ caption, items }: TermsProps) {
  return (
    <div>
      <PlateCaption className="mb-[8px]">{caption}</PlateCaption>
      <dl className="flex flex-col gap-[10px]">
        {items.map(({ term, gloss }) => (
          <div key={term}>
            <dt className={TERM}>{term}</dt>
            <dd className="font-body text-note text-ink-body">{gloss}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

const PLATE_LINK = 'text-ink-bright underline decoration-gold/60 underline-offset-[4px]'

const NESTED: ReadonlyArray<{ term: string; gloss: ReactNode }> = [
  {
    term: 'A token',
    gloss: (
      <>
        One lap of{' '}
        <RouteLink to="plate-iv" className={PLATE_LINK}>
          Plate IV
        </RouteLink>
        : the model picks one small piece of text.
      </>
    ),
  },
  {
    term: 'A turn',
    gloss: (
      <>
        One lap of{' '}
        <RouteLink to="plate-v" className={PLATE_LINK}>
          Plate V
        </RouteLink>
        : many tokens, then the harness acts on them.
      </>
    ),
  },
  { term: 'A session', gloss: 'One lap here: many turns, all in one window.' },
]

const RINGS = [5, 11.5, 18]

/** Each loop holds the one before it, so each row lights the next ring out. */
function NestedLoops() {
  return (
    <div className="@2xl:col-span-2 @5xl:col-span-1">
      <PlateCaption className="mb-[8px]">LOOPS INSIDE LOOPS</PlateCaption>
      <dl className="flex flex-col gap-x-[28px] gap-y-[10px] @2xl:grid @2xl:grid-cols-3 @5xl:flex">
        {NESTED.map(({ term, gloss }, lit) => (
          <div
            key={term}
            className="grid grid-cols-[40px_minmax(0,1fr)] grid-rows-[auto_1fr] gap-x-[14px]"
          >
            <dt className="contents">
              <svg
                aria-hidden="true"
                viewBox="0 0 40 40"
                className="row-span-2 mt-[4px] h-[40px] w-[40px] fill-none"
              >
                {RINGS.map((r, i) => (
                  <circle
                    key={r}
                    cx="20"
                    cy="20"
                    r={r}
                    className={i === lit ? 'stroke-gold' : 'stroke-ink-dim'}
                    strokeWidth={i === lit ? 2.5 : 1}
                  />
                ))}
              </svg>
              <span className={TERM}>{term}</span>
            </dt>
            <dd className="col-start-2 font-body text-note text-ink-body">{gloss}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-[12px] font-body text-note text-ink-soft">
        Designing these loops, instead of prompting every step yourself, is called loop engineering.
      </p>
    </div>
  )
}

/** The sounding's worked example: the four parts of a goal that can stop a loop. */
const GOAL_PARTS = [
  { part: 'WHAT DONE IS', says: 'All four features work.' },
  { part: 'THE PROOF', says: 'Run the test suite and show the result.' },
  { part: 'THE RULES', says: 'Leave the tests as they are.' },
  { part: 'THE WAY OUT', says: 'Or stop after five tries.' },
]

export function PlateVII() {
  // The third session is the one that fails its check, and the notes save the day.
  const [session, setSession] = useState(2)
  const [laps, setLaps] = useState(0)

  const turnTo = (next: number) => {
    setSession(next - 1)
    setLaps((n) => n + 1)
  }
  const { picks, passes } = SESSIONS[session]

  return (
    <PlateSheet label="Plate VII — Loops">
      <PlateTitleRow no="PLATE VII" title="The Circuit" subject="SUBJECT · LOOPS" />
      <PlateLede>
        Some jobs outlast one context window. One answer is a second loop around the agent’s own:
        each session starts fresh, reads the notes, does one thing, checks it, and writes down where
        it got to.
      </PlateLede>

      <ControlStrip>
        <Dial
          label="SESSION"
          name="Session"
          value={session + 1}
          display={`${session + 1}/${SESSIONS.length}`}
          valueText={`Session ${session + 1} of ${SESSIONS.length}: ${FEATURES[picks].toLowerCase()}. The check ${passes ? 'passes' : 'fails'}.`}
          min={1}
          max={SESSIONS.length}
          step={1}
          long
          onChange={turnTo}
        />
      </ControlStrip>

      <CircuitDiagram session={session} lap={laps} />

      <div className="grid gap-x-[44px] gap-y-[26px] border-t border-gold/30 pt-[24px] @2xl:grid-cols-2 @5xl:grid-cols-3">
        <Terms caption="WHAT STARTS THE NEXT LAP" items={STARTS} />
        <Terms caption="WHAT STOPS THE LOOP" items={STOPS} />
        <NestedLoops />
      </div>

      <Sounding
        plate="plate-vii"
        teaser="How to write a goal that can stop a loop, and when one long session is enough."
        example={{
          title: 'A goal you can check',
          body: (
            <>
              <p>
                “Make the contacts app better” has no end, or ends whenever the agent says so. A
                goal that can stop a loop spells out four things:
              </p>
              <dl className="divide-y divide-ink-nav/18 border-y border-ink-nav/18">
                {GOAL_PARTS.map(({ part, says }) => (
                  <div
                    key={part}
                    className="grid gap-x-[24px] py-[9px] @2xl:grid-cols-[120px_minmax(0,1fr)]"
                  >
                    <dt className="pt-[2px] font-mono text-label font-medium tracking-[.08em] text-ink-muted">
                      {part}
                    </dt>
                    <dd className="text-ink-bright italic">“{says}”</dd>
                  </div>
                ))}
              </dl>
              <p>
                In Claude Code, /goal takes a condition like this one. Each time the agent stops, a
                second, smaller model reads the conversation and rules: met, not yet, or impossible.
                It can’t run anything itself, so the proof has to be there to read.
              </p>
            </>
          ),
        }}
        tradeOff={{
          title: 'Start fresh, or keep going',
          body: (
            <>
              <p>
                A fresh session has a clear window, so old dead ends can’t crowd it. But it knows
                only what the notes say, it spends tokens catching up, and whatever nobody wrote
                down is lost.
              </p>
              <p>
                Which is better moves with the model. In 2025 Anthropic’s engineers cleared the
                window between sessions, because summing up the older turns wasn’t enough on long
                builds. With a newer model they dropped that step and ran one long session. Every
                part of a harness is a guess about what the model can’t do alone, so test it again
                when the model changes.
              </p>
            </>
          ),
        }}
        figures="The contacts app, its five sessions and its 200 people are made up. The way the sessions work follows the first source below."
      />

      <PlateFooter left={<Reviewed plate="plate-vii" />} right="UNTIL GOAL OR LIMIT" />
    </PlateSheet>
  )
}
