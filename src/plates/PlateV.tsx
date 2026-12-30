import { useId, useState, type ReactNode } from 'react'
import {
  PlateSheet,
  PlateTitleRow,
  PlateLede,
  PlateCaption,
  PlateFooter,
  PlatePanel,
} from '@/components/PlateSheet'
import type { Leg, Route } from '@/components/plotRoutes'
import { RouteDiagram } from '@/components/RouteDiagram'
import { ScaleBars } from '@/components/ScaleBars'
import { Reviewed, Sounding } from '@/components/Sounding'
import type { AnalyticsEvent } from '@/analytics/events'

/**
 * Plate V — The Self-Directed Survey (Agents).
 *
 * The model sits on top of its harness: one reasons, the other acts and
 * observes. A run log beside the drawing steps round the loop, lighting where
 * each step happens. Below, what each part of the harness is for.
 */

/** The places on the loop, in the order it runs. */
const LOOP = ['model', 'permissions', 'tools', 'checks', 'context'] as const
type Place = (typeof LOOP)[number] | 'answer'

const ROUTES: ReadonlyArray<Route> = [
  { from: 'goal', to: 'model' },
  ...LOOP.map((from, i) => ({ from, to: LOOP[(i + 1) % LOOP.length] })),
  { from: 'model', to: 'answer' },
]

const PLACE_NAMES: Readonly<Record<Place, string>> = {
  model: 'THE MODEL',
  permissions: 'PERMISSIONS',
  tools: 'TOOLS',
  checks: 'CHECKS',
  context: 'CONTEXT',
  answer: 'ANSWER',
}

interface Step {
  at: Place
  text: string
}

// illustrative — a made-up run, not a transcript
const RUN: ReadonlyArray<{ turn: string; steps: ReadonlyArray<Step> }> = [
  {
    turn: 'TURN 1',
    steps: [
      { at: 'model', text: '“I’ll look at the code that reads dates.”' },
      { at: 'tools', text: 'Opens parseDate.ts. Reading is allowed.' },
      { at: 'context', text: 'The file joins what the model can see.' },
    ],
  },
  {
    turn: 'TURN 2',
    steps: [
      { at: 'model', text: '“It reads them in local time. I’ll switch it to UTC.”' },
      { at: 'permissions', text: 'The harness asks before an edit. You say yes.' },
      { at: 'tools', text: 'Saves the change.' },
    ],
  },
  {
    turn: 'TURN 3',
    steps: [
      { at: 'model', text: '“Now to see if that worked.”' },
      { at: 'tools', text: 'Runs the tests.' },
      { at: 'checks', text: '41 pass, 0 fail.' },
    ],
  },
  {
    turn: 'LAST TURN',
    steps: [
      {
        at: 'answer',
        text: '“Fixed: dates are read in UTC now.” It asks for no tool, so the loop ends.',
      },
    ],
  },
]

const STEPS = RUN.flatMap(({ steps }) => steps)

/** The way round from where the step before left off, whether or not it stopped in between. */
function trailTo(step: number): Leg[] {
  const { at } = STEPS[step]
  if (step === 0) return [{ from: 'goal', to: at }]
  const trail: Leg[] = []
  const end = at === 'answer' ? 'model' : at
  let here = LOOP.findIndex((place) => place === STEPS[step - 1].at)
  while (LOOP[here] !== end) {
    const next = (here + 1) % LOOP.length
    trail.push({ from: LOOP[here], to: LOOP[next] })
    here = next
  }
  return at === 'answer' ? [...trail, { from: 'model', to: 'answer' }] : trail
}

const TRAILS = STEPS.map((_, step) => trailTo(step))

const PLAIN = 'border-gold/35 bg-card'
/** Opaque, like every station: the tint is laid over the card color. */
const LIT = 'border-gold bg-card bg-linear-to-b from-gold/14 to-gold/14 outline outline-gold'

interface StationProps {
  id: Place
  /** Where the run is now. */
  at: Place
  className: string
  children: ReactNode
}

function Station({ id, at, className, children }: StationProps) {
  const lit = id === at
  return (
    <div
      data-station={id}
      aria-current={lit ? 'step' : undefined}
      className={`rounded-[3px] border px-[6px] py-[12px] text-center @xs:px-[8px] @2xl:px-[16px] @5xl:py-[16px] ${
        lit ? LIT : PLAIN
      } ${className}`}
    >
      <h3 className="font-mono text-label font-medium tracking-[.06em] text-gold">
        {PLACE_NAMES[id]}
      </h3>
      <p className="mt-[2px] font-body text-note text-ink-body">{children}</p>
    </div>
  )
}

/** Both columns of the harness stand in from its frame by this much. */
const LEFT = 'col-start-1 ml-[8px] @xs:ml-[12px]'
const RIGHT = 'col-start-2 mr-[8px] @xs:mr-[12px]'

/** The loop: down the right of the harness to act, up the left to observe. */
function HarnessDiagram({ step }: { step: number }) {
  const { at } = STEPS[step]
  const terminal =
    'row-start-1 justify-self-center px-[8px] py-[3px] font-mono text-label font-medium tracking-[.1em]'
  const beat =
    'row-start-2 flex h-[44px] items-center pl-[calc(50%+12px)] font-mono text-label tracking-[.1em] text-ink-muted @5xl:h-[68px]'
  return (
    <RouteDiagram
      routes={ROUTES}
      trail={TRAILS[step]}
      className="mx-auto grid w-full max-w-[520px] grid-cols-2 content-center gap-x-[24px] @xs:gap-x-[30px] @2xl:gap-x-[48px]"
    >
      <div data-station="goal" className={`${terminal} ${LEFT} text-gold`}>
        GOAL
      </div>
      <Station id="model" at={at} className="col-span-2 mt-[34px] @5xl:mt-[44px]">
        <span className="block font-display text-[20px] leading-[1.35] font-medium text-ink-bright">
          Reason
        </span>
        Picks the next step, or says it is done.
      </Station>
      <div className="relative col-span-2 mt-[44px] grid grid-cols-subgrid rounded-[3px] border border-gold/45 py-[24px] outline outline-offset-[4px] outline-gold/20 @5xl:mt-[60px] @5xl:py-[30px]">
        <p className="absolute top-0 left-1/2 -translate-1/2 bg-sheet px-[10px] font-mono text-label font-medium tracking-[.14em] whitespace-nowrap text-gold">
          THE HARNESS
        </p>
        <Station id="permissions" at={at} className={`${RIGHT} row-start-1`}>
          May it run, or must a person say yes?
        </Station>
        <p className={`${beat} ${RIGHT}`}>ACT</p>
        <Station id="tools" at={at} className={`${RIGHT} row-start-3`}>
          Carry it out: open, edit, run, search.
        </Station>
        <Station id="checks" at={at} className={`${LEFT} row-start-3`}>
          Show whether it worked.
        </Station>
        <p className={`${beat} ${LEFT}`}>OBSERVE</p>
        <Station id="context" at={at} className={`${LEFT} row-start-1`}>
          What the model sees next.
        </Station>
      </div>
      <div
        data-station="answer"
        aria-current={at === 'answer' ? 'step' : undefined}
        className={`${terminal} ${RIGHT} ${at === 'answer' ? 'rounded-[2px] bg-gold text-sheet' : 'text-gold'}`}
      >
        ANSWER
      </div>
    </RouteDiagram>
  )
}

interface RunLogProps {
  step: number
  onPick: (step: number) => void
}

const CONTROL_EVENT: AnalyticsEvent = 'cta-plate-control'

/** The run as a list of radio buttons: arrow keys walk it, one step at a time. */
function RunLog({ step, onPick }: RunLogProps) {
  const name = useId()
  let index = 0
  return (
    <PlatePanel caption="ONE RUN, STEP BY STEP">
      <p id={name} className="font-body text-note text-ink-body">
        The goal: “Fix the date test.” Pick a step to see where it happens.
      </p>
      <div role="radiogroup" aria-labelledby={name} className="mt-[12px] flex flex-col gap-[10px]">
        {RUN.map(({ turn, steps }) => (
          <div key={turn} className="border-t border-ink-nav/18 pt-[10px]">
            <p className="mb-[4px] font-mono text-label tracking-[.1em] text-ink-muted">{turn}</p>
            {steps.map(({ at, text }) => {
              const value = index++
              return (
                <label
                  key={value}
                  className="grid cursor-pointer grid-cols-[13px_minmax(0,1fr)] items-start gap-x-[12px] rounded-[2px] py-[5px] hover:bg-gold/5 has-checked:bg-gold/10 has-focus-visible:outline-2 has-focus-visible:outline-gold @2xl:grid-cols-[13px_96px_minmax(0,1fr)]"
                >
                  <input
                    type="radio"
                    name={name}
                    value={value}
                    checked={value === step}
                    onChange={() => onPick(value)}
                    className="peer sr-only"
                    data-umami-event={CONTROL_EVENT}
                    data-umami-event-mode={`step ${value + 1}`}
                  />
                  <span
                    aria-hidden="true"
                    className="mt-[5px] h-[13px] w-[13px] rounded-full border-[1.5px] border-gold peer-checked:bg-gold"
                  />
                  <span className="pt-[2px] font-mono text-label font-medium tracking-[.06em] text-gold">
                    {PLACE_NAMES[at]}
                  </span>{' '}
                  <span
                    className={`col-start-2 font-body text-note @2xl:col-start-3 ${
                      at === 'model' ? 'text-ink-bright' : 'text-ink-body'
                    }`}
                  >
                    {text}
                  </span>
                </label>
              )
            })}
          </div>
        ))}
      </div>
    </PlatePanel>
  )
}

const HARNESS_NOTES = [
  {
    heading: 'TOOLS',
    body: 'A model can only write text. A tool call is text that asks for something, such as opening a file or running a command, and the harness does it. Without tools, an agent is a chat.',
  },
  {
    heading: 'PERMISSIONS',
    body: 'Which steps run on their own, and which wait for you. Claude Code has modes for this: ask before edits and commands, let edits through, plan first, or have a classifier block what looks risky.',
  },
  {
    heading: 'CHECKS',
    body: 'Something other than the model’s word for it: a test, a build, a screenshot. Without one, an agent stops when the work looks done. A Claude Code hook can run the check every time.',
  },
  {
    heading: 'CONTEXT',
    body: 'The goal, the project’s instructions and every result so far. When the window fills, the harness sums up the older turns. Claude Code also reads a project’s CLAUDE.md file as each session starts.',
  },
] as const

/** The sounding's worked example: small error rates over many steps. */
const ODDS = (() => {
  // illustrative — a made-up rate, not measured
  const right = 0.95
  // A check that catches every slip, then one more try.
  const checked = 1 - (1 - right) ** 2
  return { short: right ** 10, long: right ** 20, checked: checked ** 20 }
})()

const percent = (share: number) => `${Math.round(share * 100)}%`

export function PlateV() {
  const [step, setStep] = useState(0)

  return (
    <PlateSheet label="Plate V — Agents">
      <PlateTitleRow no="PLATE V" title="The Self-Directed Survey" subject="SUBJECT · AGENTS" />
      <PlateLede>
        An agent is a model working in a loop: it picks a step, the step is carried out, and it
        looks at what happened before picking again. The model only does the picking. The harness,
        the software around it, does the rest.
      </PlateLede>

      <div className="grid gap-x-[28px] gap-y-[28px] @3xl:grid-cols-2 @5xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] @5xl:gap-x-[44px]">
        <HarnessDiagram step={step} />
        <RunLog step={step} onPick={setStep} />
      </div>

      <div className="grid gap-x-[32px] gap-y-[20px] border-t border-gold/30 pt-[22px] @2xl:grid-cols-2 @5xl:grid-cols-4">
        {HARNESS_NOTES.map((note) => (
          <div key={note.heading}>
            <PlateCaption className="mb-[7px]">{note.heading}</PlateCaption>
            <p className="font-body text-note text-ink-body">{note.body}</p>
          </div>
        ))}
      </div>

      <Sounding
        plate="plate-v"
        teaser="Why small slips add up over a long run, and when not to use an agent at all."
        example={{
          title: 'Small slips add up',
          body: (
            <>
              <p>
                Say each step comes out right 95 times in 100. That sounds safe, but a run is only
                right if every step is. Here is the chance that nothing went wrong:
              </p>
              <ScaleBars
                full={1}
                bars={[
                  { label: '10 steps, no checks', value: ODDS.short, display: percent(ODDS.short) },
                  { label: '20 steps, no checks', value: ODDS.long, display: percent(ODDS.long) },
                  {
                    label: '20 steps, each one checked',
                    value: ODDS.checked,
                    display: percent(ODDS.checked),
                    highlight: true,
                  },
                ]}
              />
              <p>
                In the last row a check catches each slip and the agent tries that step once more.
                Real slips are messier: they can depend on each other, and no check catches them
                all. The pattern still holds, so a longer run needs more checks along the way.
              </p>
            </>
          ),
        }}
        tradeOff={{
          title: 'A fixed route, or a free one',
          body: (
            <>
              <p>
                If you can write the steps down ahead of time, do that. A fixed route, usually
                called a workflow, costs less, runs faster and takes the same path every time.
              </p>
              <p>
                An agent earns its cost when nobody can say how many steps the job will take, and
                when something in the loop, such as a test, can tell it whether it is right. Without
                that second part it has only its own opinion to steer by.
              </p>
            </>
          ),
        }}
        figures="The run, its file names and the 95 in 100 are made up. The three percentages are worked out from it."
      />

      <PlateFooter left={<Reviewed plate="plate-v" />} right="REASON · ACT · OBSERVE" />
    </PlateSheet>
  )
}
