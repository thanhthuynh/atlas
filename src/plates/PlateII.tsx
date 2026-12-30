import { useState } from 'react'
import {
  PlateSheet,
  PlateTitleRow,
  PlateLede,
  PlateCaption,
  PlateFooter,
  PlatePanel,
} from '@/components/PlateSheet'
import { ChipGroup, ControlStrip, Gist } from '@/components/controls'
import { ScaleBars } from '@/components/ScaleBars'
import { Reviewed, Sounding } from '@/components/Sounding'
import { Swap } from '@/components/Swap'
import type { AnalyticsEvent } from '@/analytics/events'
import { commas } from '@/plates/format'

/**
 * Plate II — Standing Orders (Instructions).
 *
 * One session at four moments. The reader picks a moment and reads what the
 * model has in front of it then. Under that, the five layers of instruction
 * against the same four moments: each track shows when its layer enters the
 * window, in outline or in full, and what compaction leaves of it.
 */

/** Something in the window: which layer it is, and what it says. */
interface Passage {
  layer: string
  says: string
  /** An outline stands in for the full text. */
  outline?: true
  /** It arrived at this moment, or was read again. */
  arrives?: true
}

// illustrative — one made-up session, not a transcript
const SAYS = {
  system: 'You are a coding agent. Be careful, and say what you changed.',
  project: 'Run npm test before every commit.',
  memory: 'Release notes go out on Thursdays.',
  outline: 'release-notes: turns merged changes into a changelog.',
  message: 'Write this week’s release notes.',
  skill: 'List what merged since the last release. Say what each change means for a reader.',
  summary: 'You asked for this week’s release notes. Nine changes are listed; two are left.',
}

/** The session, moment by moment, and what the window holds at each. */
const SESSION: ReadonlyArray<{ moment: string; gist: string; window: ReadonlyArray<Passage> }> = [
  {
    moment: 'SESSION STARTS',
    gist: 'Four layers are loaded before you type a word. One, the skill, is only an outline.',
    window: [
      { layer: 'SYSTEM PROMPT', says: SAYS.system, arrives: true },
      { layer: 'PROJECT FILE', says: SAYS.project, arrives: true },
      { layer: 'MEMORY', says: SAYS.memory, arrives: true },
      { layer: 'SKILL, IN OUTLINE', says: SAYS.outline, outline: true, arrives: true },
    ],
  },
  {
    moment: 'YOU ASK',
    gist: 'Your message joins what was there. The model reads all of it, every time.',
    window: [
      { layer: 'SYSTEM PROMPT', says: SAYS.system },
      { layer: 'PROJECT FILE', says: SAYS.project },
      { layer: 'MEMORY', says: SAYS.memory },
      { layer: 'SKILL, IN OUTLINE', says: SAYS.outline, outline: true },
      { layer: 'YOUR MESSAGE', says: SAYS.message, arrives: true },
    ],
  },
  {
    moment: 'A SKILL FITS',
    gist: 'The task matches the skill’s outline, so the model loads the rest of the skill.',
    window: [
      { layer: 'SYSTEM PROMPT', says: SAYS.system },
      { layer: 'PROJECT FILE', says: SAYS.project },
      { layer: 'MEMORY', says: SAYS.memory },
      { layer: 'SKILL, IN OUTLINE', says: SAYS.outline, outline: true },
      { layer: 'YOUR MESSAGE', says: SAYS.message },
      { layer: 'SKILL, IN FULL', says: SAYS.skill, arrives: true },
    ],
  },
  {
    moment: 'WINDOW COMPACTS',
    gist: 'The window filled up. Files are read again. Your message is now only a summary.',
    window: [
      { layer: 'SYSTEM PROMPT', says: SAYS.system },
      { layer: 'PROJECT FILE', says: SAYS.project, arrives: true },
      { layer: 'MEMORY', says: SAYS.memory, arrives: true },
      { layer: 'SKILL, IN OUTLINE', says: SAYS.outline, outline: true, arrives: true },
      { layer: 'SUMMARY', says: SAYS.summary, outline: true, arrives: true },
      { layer: 'SKILL, IN FULL', says: SAYS.skill, arrives: true },
    ],
  },
]

const MOMENTS = SESSION.map(({ moment }) => moment)
const CONTROL_EVENT: AnalyticsEvent = 'cta-plate-control'

/**
 * A layer's state at one moment. Capitals enter the window there, small letters
 * carry on from before: full text (F/f), outline only (O/o), or not yet (-).
 */
type Mark = 'F' | 'f' | 'O' | 'o' | '-'

interface Layer {
  name: string
  from: string
  gloss: string
  track: readonly [Mark, Mark, Mark, Mark]
  loads: string
  after: string
}

const LAYERS: ReadonlyArray<Layer> = [
  {
    name: 'System prompt',
    from: "the app's maker",
    gloss: 'Who the model is here, and how it must act.',
    track: ['F', 'f', 'f', 'f'],
    loads: 'Loads first',
    after: 'still applies after compaction',
  },
  {
    name: 'Project file',
    from: 'your team',
    gloss: 'How this project works. Many agents read AGENTS.md. Claude Code also has CLAUDE.md.',
    track: ['F', 'f', 'f', 'F'],
    loads: 'Loads at the start',
    after: 'read from disk again after compaction',
  },
  {
    name: 'Memory',
    from: 'the model itself',
    gloss: 'Notes it saved in earlier sessions.',
    track: ['F', 'f', 'f', 'F'],
    loads: 'Loads at the start',
    after: 'read from disk again after compaction',
  },
  {
    name: 'Skill',
    from: 'you, your team or a plugin',
    gloss: 'Know-how for one kind of task.',
    track: ['O', 'o', 'F', 'F'],
    loads: 'Only its description loads at the start. The full text loads when a task fits',
    after: 'comes back after compaction, up to a size limit',
  },
  {
    name: 'Your message',
    from: 'you',
    gloss: 'What you want now.',
    track: ['-', 'F', 'f', 'O'],
    loads: 'Loads when you send it',
    after: 'survives compaction only as part of a summary',
  },
]

const isFull = (mark: Mark) => mark === 'F' || mark === 'f'
const enters = (mark: Mark) => mark === 'F' || mark === 'O'

/** Solid while the full text is in the window, dashed while only an outline is. */
const lineFor = (mark: Mark) =>
  mark === '-'
    ? 'border-transparent'
    : `border-gold ${isFull(mark) ? '' : 'border-dashed opacity-70'}`

/** A layer that is in the window: the whole of it, or only an outline. */
const dotFor = (full: boolean) =>
  `rounded-full border-2 border-gold ${full ? 'bg-gold' : 'bg-sheet'}`

/** What the model has in front of it at one moment. What has just arrived is tinted. */
function WindowAt({ window }: { window: ReadonlyArray<Passage> }) {
  return (
    <ol className="flex flex-col gap-[4px]">
      {window.map(({ layer, says, outline, arrives }) => (
        <li
          key={layer}
          data-arrives={arrives}
          className="grid grid-cols-[11px_minmax(0,1fr)] gap-x-[12px] rounded-[2px] px-[10px] py-[6px] data-arrives:bg-gold/10 @2xl:grid-cols-[11px_150px_minmax(0,1fr)]"
        >
          <span aria-hidden="true" className={`mt-[5px] h-[11px] w-[11px] ${dotFor(!outline)}`} />
          <span className="pt-[2px] font-mono text-label font-medium tracking-[.06em] text-gold">
            {layer}
          </span>{' '}
          <span
            className={`col-start-2 font-body text-note italic @2xl:col-start-3 ${
              arrives ? 'text-ink-bright' : 'text-ink-body'
            }`}
          >
            “{says}”
          </span>
        </li>
      ))}
    </ol>
  )
}

/** One layer's passage through the session; its caption says the same in words. */
function Track({ track, now }: { track: Layer['track']; now: number }) {
  return (
    <div aria-hidden="true" className="grid h-[24px] grid-cols-4">
      {track.map((mark, i) => (
        <span
          key={i}
          className={`relative flex items-center justify-center ${i === now ? 'bg-gold/12' : ''}`}
        >
          <span
            className={`absolute top-1/2 right-1/2 left-0 border-t-2 ${lineFor(track[i - 1] ?? '-')}`}
          />
          <span className={`absolute top-1/2 right-0 left-1/2 border-t-2 ${lineFor(mark)}`} />
          {enters(mark) && (
            <span className={`relative h-[13px] w-[13px] ${dotFor(isFull(mark))}`} />
          )}
        </span>
      ))}
    </div>
  )
}

function LoadingChart({ now }: { now: number }) {
  const row =
    '@3xl:grid @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] @3xl:gap-x-[36px] @5xl:gap-x-[56px]'
  return (
    <div>
      <div className={`${row} pb-[10px]`}>
        <PlateCaption className="mb-[12px] @3xl:mb-0">WHEN EACH LAYER LOADS</PlateCaption>
        <div
          aria-hidden="true"
          className="grid grid-cols-4 items-end text-center font-mono text-label font-medium tracking-[.02em] text-ink-muted @2xl:tracking-[.08em]"
        >
          {MOMENTS.map((moment, i) => (
            <span key={moment} className={i === now ? 'text-gold' : ''}>
              {moment}
            </span>
          ))}
        </div>
      </div>

      <ol>
        {LAYERS.map((layer) => (
          <li key={layer.name} className={`${row} border-t border-ink-nav/18 py-[16px]`}>
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-x-[14px]">
                <h4 className="font-display text-[18px] leading-[1.4] font-medium text-ink-bright">
                  {layer.name}
                </h4>
                <span className="font-body text-note text-ink-muted">from {layer.from}</span>
              </div>
              <p className="font-body text-note text-ink-soft">{layer.gloss}</p>
            </div>
            <div className="mt-[10px] @3xl:mt-0">
              <Track track={layer.track} now={now} />
              <p className="mt-[6px] font-body text-note text-ink-soft">
                {layer.loads}; {layer.after}.
              </p>
            </div>
          </li>
        ))}
      </ol>

      <div
        aria-hidden="true"
        className="flex flex-wrap gap-x-[26px] gap-y-[6px] border-t border-ink-nav/18 pt-[14px] font-mono text-label text-ink-muted"
      >
        <span className="flex items-center gap-[10px]">
          <span className={`h-[11px] w-[11px] ${dotFor(true)}`} />
          <span className="w-[26px] border-t-2 border-gold" />
          in full
        </span>
        <span className="flex items-center gap-[10px]">
          <span className={`h-[11px] w-[11px] ${dotFor(false)}`} />
          <span className="w-[26px] border-t-2 border-dashed border-gold opacity-70" />
          only an outline
        </span>
      </div>
    </div>
  )
}

const ORDERS = [
  { term: 'Role', gloss: 'who the model acts as' },
  { term: 'Voice & Tone', gloss: 'how it should sound' },
  { term: 'Boundaries', gloss: 'what it must refuse or avoid' },
  { term: 'Tools', gloss: 'instruments it may call' },
  { term: 'Format', gloss: 'the shape of its replies' },
  { term: 'Knowledge', gloss: 'facts and context to assume' },
] as const

// The example session in the Claude Code docs, whose counts are illustrative.
const STARTUP = [
  { label: 'System prompt', value: 4200 },
  { label: 'Project CLAUDE.md', value: 1800 },
  { label: 'Memory', value: 680 },
  { label: 'Skill descriptions', value: 450 },
  { label: 'Your own CLAUDE.md', value: 320 },
  { label: 'Environment details', value: 280 },
  { label: 'Tool names', value: 120 },
] as const

const STARTUP_TOTAL = STARTUP.reduce((sum, { value }) => sum + value, 0)

export function PlateII() {
  const [now, setNow] = useState(0)

  return (
    <PlateSheet label="Plate II — System Prompt">
      <PlateTitleRow
        no={'PLATE\u00A0II'}
        title="Standing Orders"
        subject={'SUBJECT\u00A0·\u00A0INSTRUCTIONS'}
      />
      <PlateLede>
        A model begins each session knowing nothing about you or your project. What it knows arrives
        as layers of text. Some load before you type a word, and some only when a task calls for
        them.
      </PlateLede>

      <ControlStrip>
        <ChipGroup
          label="MOMENT"
          options={MOMENTS.map((moment) => ({ value: moment, label: moment }))}
          value={MOMENTS[now]}
          onChange={(moment) => setNow(MOMENTS.indexOf(moment))}
          event={CONTROL_EVENT}
        />
        <Gist all={SESSION.map(({ gist }) => gist)} picked={now} />
      </ControlStrip>

      <PlatePanel caption="WHAT THE MODEL READS">
        <Swap
          as="div"
          items={SESSION.map(({ moment, window }) => (
            <WindowAt key={moment} window={window} />
          ))}
          picked={now}
        />
      </PlatePanel>

      <LoadingChart now={now} />

      <div className="grid gap-[24px] border-t border-gold/30 pt-[24px] @3xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] @3xl:gap-[36px]">
        <div>
          <PlateCaption>WHAT A SYSTEM PROMPT SETS</PlateCaption>
          <dl className="grid gap-x-[28px] gap-y-[12px] @2xl:grid-cols-2">
            {ORDERS.map((entry) => (
              <div
                key={entry.term}
                className="relative pl-[23px] before:absolute before:top-[7px] before:left-0 before:h-[9px] before:w-[9px] before:rounded-full before:border-[1.5px] before:border-gold"
              >
                <dt className="font-display text-[17px] leading-[1.35] font-medium text-ink-bright">
                  {entry.term}
                </dt>
                <dd className="font-body text-note text-ink-soft">{entry.gloss}</dd>
              </div>
            ))}
          </dl>
        </div>
        <PlatePanel caption="A REQUEST, NOT A GUARANTEE">
          <p className="font-body text-note text-ink-body">
            These layers steer a model. They don&apos;t bind it. If something must happen every
            time, put it in code that runs around the model: a hook, a permission rule or a test.
          </p>
        </PlatePanel>
      </div>

      <Sounding
        plate="plate-ii"
        teaser="What is already loaded before you type, and when a rule belongs in a skill."
        example={{
          title: `${commas(STARTUP_TOTAL)} tokens before the first word`,
          body: (
            <>
              <p>
                The example session in the Claude Code docs opens with this much in the window. That
                is under 1% of a million tokens, but it goes out again with every request.
              </p>
              <ScaleBars bars={STARTUP.map((bar) => ({ ...bar, display: commas(bar.value) }))} />
              <p>The first request in that session adds 45 tokens.</p>
            </>
          ),
        }}
        tradeOff={{
          title: 'Always loaded, or loaded when it fits',
          body: (
            <>
              <p>
                A line in the project file is read on every request, whether the task needs it or
                not. The same line in a skill costs only a short description until a task fits, but
                the model has to notice that it does.
              </p>
              <p>
                So keep the project file short, and move step-by-step procedures into skills. The
                Claude Code docs suggest staying under 200 lines.
              </p>
            </>
          ),
        }}
        figures="The token counts in the worked example come from the Claude Code docs, which call them illustrative. The session you step through, and every line quoted from it, is made up."
      />

      <PlateFooter left={<Reviewed plate="plate-ii" />} right="SENT AGAIN WITH EVERY REQUEST" />
    </PlateSheet>
  )
}
