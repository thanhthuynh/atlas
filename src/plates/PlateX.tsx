import { useId, useState, type CSSProperties, type ReactNode } from 'react'
import {
  PlateSheet,
  PlateTitleRow,
  PlateLede,
  PlateCaption,
  PlateFooter,
} from '@/components/PlateSheet'
import type { Route } from '@/components/plotRoutes'
import { RouteDiagram } from '@/components/RouteDiagram'
import { ScaleBars } from '@/components/ScaleBars'
import { Reviewed, Sounding } from '@/components/Sounding'
import type { AnalyticsEvent } from '@/analytics/events'
import { commas } from '@/plates/format'

/**
 * Plate X — The Chandlery (Extensions).
 *
 * One session with five stops, each with the add-on that serves it, and a gauge
 * of what the five have put in the window by then. Switch one off and its stop
 * says what happens without it, and the gauge moves. Below, four of the five go
 * into one crate, a plugin, and on to a second project.
 */

type FittingId = 'project-file' | 'server' | 'subagent' | 'hook' | 'skill'

/** What a stop puts in the window, and in what words. */
interface Load {
  text: string
  tokens: number
}

interface Fitting {
  id: FittingId
  name: string
  gloss: string
  /** The moment of the session that calls for it. */
  stop: string
  /** Its name and description, which load as every session starts. */
  outline: number
  fitted: Load
  without: Load
  /** What it uses in a window of its own. */
  apart?: number
}

// illustrative — a made-up session. The sizes are near the ones in the Claude
// Code docs' example, which are illustrative too.
const FITTINGS: ReadonlyArray<Fitting> = [
  {
    id: 'project-file',
    name: 'Project file',
    gloss: 'How this project works',
    stop: 'THE SESSION STARTS',
    outline: 0,
    fitted: {
      text: 'All of it loads, in every session. Of the rest, only names and short descriptions load.',
      tokens: 1800,
    },
    without: {
      text: 'Without it, the model starts cold, and you correct the same mistake again.',
      tokens: 0,
    },
  },
  {
    id: 'server',
    name: 'MCP server',
    gloss: 'A line to an outside system',
    stop: 'READS THE REPORT',
    outline: 120,
    fitted: {
      text: 'The model looks up one tool in full, calls it, and the bug report comes in.',
      tokens: 1100,
    },
    without: {
      text: 'Without it, you copy the report over from a browser tab.',
      tokens: 600,
    },
  },
  {
    id: 'subagent',
    name: 'Subagent',
    gloss: 'A helper with a window of its own',
    stop: 'FINDS THE CAUSE',
    outline: 60,
    fitted: {
      text: 'The search runs somewhere else. Only its report comes back.',
      tokens: 400,
    },
    without: {
      text: 'Without it, the search runs here, and every file it opens stays.',
      tokens: 9900,
    },
    apart: 9900,
  },
  {
    id: 'hook',
    name: 'Hook',
    gloss: 'Your own code, run on an event',
    stop: 'SAVES THE FIX',
    outline: 0,
    fitted: {
      text: 'The formatter runs after every edit. The model never sees it.',
      tokens: 0,
    },
    without: {
      text: 'Without it, the model has to remember to run the formatter.',
      tokens: 150,
    },
  },
  {
    id: 'skill',
    name: 'Skill',
    gloss: 'Know-how for one kind of task',
    stop: 'WRITES IT UP',
    outline: 90,
    fitted: {
      text: 'Release notes fit its description, so its steps load in full.',
      tokens: 600,
    },
    without: {
      text: 'Without it, you paste the same steps in again.',
      tokens: 600,
    },
  },
]

/** What was in the window as each stop began, and what the stop added. */
function gauge(off: ReadonlySet<FittingId>) {
  let total = 0
  return FITTINGS.map(({ id, fitted, without }, i) => {
    const before = total
    const outlines =
      i === 0
        ? FITTINGS.reduce((sum, fitting) => sum + (off.has(fitting.id) ? 0 : fitting.outline), 0)
        : 0
    const adds = outlines + (off.has(id) ? without : fitted).tokens
    total += adds
    return { before, adds, total }
  })
}

/** The top of the gauge, a little over the most it can hold. */
const FULL = 16_000
const MARKS = [5000, 10_000, 15_000]
const share = (tokens: number) => `${(tokens / FULL) * 100}%`

const CONTROL_EVENT: AnalyticsEvent = 'cta-plate-control'

/** The goods on the shelf: a sheet, a mooring, a rowing boat, a hook and a pilot book. */
const GLYPHS: Record<FittingId, string> = {
  'project-file': 'M1 5h17l8 8v30H1z M18 5v8h8 M7 21h13 M7 28h13 M7 35h8',
  server:
    'M2 14c0-4 5-6 12-6s12 2 12 6-4 5-6 6H8c-2-1-6-2-6-6z M8 20v17 M20 20v17 M3 43c0-4 3-6 5-6h12c2 0 5 2 5 6z M8 25l12 3 M8 30l12 3 M20 28c9 0 15-4 23-13',
  subagent: 'M1 28h40c-2 9-9 13-20 13S3 37 1 28z M11 10l11 18 M31 10L20 28 M9 12l4-3 M33 12l-4-3',
  hook: 'M20 14v17a9.500 9.500 0 0 1-19 0v-9l6 7 M20 14a4 4 0 1 1 .1 0',
  skill: 'M19 14C14 9 7 8 1 8v28c6 0 13 1 18 6c5-5 12-6 18-6V8c-6 0-13 1-18 6z M19 14v28',
}

function Glyph({ id, className }: { id: FittingId; className: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 48 48"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`fill-none ${className}`}
    >
      <path d={GLYPHS[id]} />
    </svg>
  )
}

interface FittingSwitchProps {
  fitting: Fitting
  on: boolean
  onSwitch: () => void
}

/** An add-on on the shelf: the whole of it is the switch. */
function FittingSwitch({ fitting: { id, name, gloss }, on, onSwitch }: FittingSwitchProps) {
  const glossId = useId()
  return (
    <label className="grid cursor-pointer grid-cols-[44px_minmax(0,1fr)_auto] items-center gap-x-[14px] rounded-[3px] hover:bg-gold/5 has-focus-visible:outline-2 has-focus-visible:outline-gold @2xl:row-span-2 @2xl:content-start @5xl:row-span-1 @5xl:-ml-[8px] @5xl:grid-cols-[minmax(0,1fr)_auto] @5xl:gap-y-[8px] @5xl:p-[8px] @5xl:pr-[14px]">
      <Glyph
        id={id}
        className={`h-[44px] w-[44px] @5xl:h-[52px] @5xl:w-[52px] ${on ? 'stroke-gold' : 'stroke-ink-dim'}`}
      />
      <span className="@5xl:col-span-2 @5xl:row-start-2">
        <span
          className={`block font-display text-[19px] leading-[1.3] font-medium ${on ? 'text-ink-bright' : 'text-ink-muted'}`}
        >
          {name}
        </span>
        <span id={glossId} className="block font-body text-note text-ink-muted">
          {gloss}
        </span>
      </span>
      <input
        type="checkbox"
        role="switch"
        checked={on}
        onChange={onSwitch}
        aria-label={name}
        aria-describedby={glossId}
        className="peer sr-only"
        data-umami-event={CONTROL_EVENT}
        data-umami-event-mode={name}
      />
      <span
        aria-hidden="true"
        className="flex h-[20px] w-[36px] items-center rounded-full border-[1.5px] border-ink-dim px-[3px] *:h-[11px] *:w-[11px] *:rounded-full *:bg-ink-muted motion-safe:*:transition-transform peer-checked:border-gold peer-checked:*:translate-x-[16px] peer-checked:*:bg-gold @5xl:col-start-2 @5xl:row-start-1 @5xl:self-start"
      >
        <span />
      </span>
    </label>
  )
}

type Level = ReturnType<typeof gauge>[number]

/** What happens at a stop. Both texts hold their room, so a switch never moves the page. */
function Stop({ fitting, on, level }: { fitting: Fitting; on: boolean; level: Level }) {
  return (
    <div className="flex flex-col gap-[4px] @5xl:pt-[16px] @5xl:pr-[18px] @5xl:pb-[14px]">
      <span
        aria-hidden="true"
        className="relative mb-[10px] hidden h-[11px] items-center before:absolute before:inset-x-0 before:-right-[18px] before:border-t-[1.5px] before:border-gold/45 @5xl:flex"
      >
        <span
          className={`relative h-[11px] w-[11px] rounded-full border-2 border-gold ${on ? 'bg-gold' : 'bg-sheet'}`}
        />
      </span>
      <h4 className="font-mono text-label font-medium tracking-[.08em] text-gold">
        {fitting.stop}
      </h4>
      <div className="grid font-body text-note text-ink-body *:col-start-1 *:row-start-1">
        <p className={on ? '' : 'invisible'}>{fitting.fitted.text}</p>
        <p className={on ? 'invisible' : ''}>{fitting.without.text}</p>
      </div>
      <p className="mt-auto pt-[2px] font-mono text-label font-medium tracking-[.06em] text-ink-bright">
        +{commas(level.adds)} TOKENS
      </p>
    </div>
  )
}

const TIDE = 'absolute motion-safe:transition-all motion-safe:duration-(--motion-unroll)'

interface GaugeProps {
  fitting: Fitting
  on: boolean
  level: Level
  first: boolean
}

/** The window's level at a stop: a bar along a phone, and a lock filling up on a wide sheet. */
function Gauge({ fitting: { apart }, on, level: { before, adds, total }, first }: GaugeProps) {
  const label = `${commas(total)} tokens in the window so far`
  return (
    <div
      role="img"
      aria-label={
        apart && on ? `${label}, and ${commas(apart)} in a window of the subagent’s own` : label
      }
      className={`relative grid grid-cols-[minmax(0,1fr)_50px] items-center gap-x-[10px] gap-y-[6px] font-mono text-label @5xl:block @5xl:h-[250px] @5xl:border-y @5xl:border-l @5xl:border-gold/30 @5xl:bg-blue/10 ${first ? '' : '@5xl:border-l-ink-nav/14'} in-last:@5xl:border-r`}
      style={
        {
          '--before': share(before),
          '--adds': share(adds),
          '--total': share(total),
        } as CSSProperties
      }
    >
      <span className="relative h-[14px] bg-blue/14 @5xl:absolute @5xl:inset-0 @5xl:h-auto @5xl:bg-transparent">
        <span
          className={`${TIDE} inset-y-0 left-0 w-(--before) bg-blue/60 @5xl:inset-x-0 @5xl:top-auto @5xl:h-(--before) @5xl:w-auto @5xl:border-t @5xl:border-blue @5xl:bg-blue/35`}
        />
        <span
          className={`${TIDE} inset-y-0 left-(--before) w-(--adds) bg-gold @5xl:inset-x-0 @5xl:top-auto @5xl:bottom-(--before) @5xl:h-(--adds) @5xl:w-auto`}
        />
      </span>
      {first && (
        <span className="absolute inset-y-0 left-0 hidden w-[7px] bg-[repeating-linear-gradient(to_top,var(--color-gold)_0_1px,transparent_1px_6.25%)] opacity-60 @5xl:block">
          {MARKS.map((mark) => (
            <span
              key={mark}
              className="absolute bottom-(--at) left-0 w-[14px] border-t border-gold"
              style={{ '--at': share(mark) } as CSSProperties}
            />
          ))}
        </span>
      )}
      {first &&
        MARKS.map((mark) => (
          <span
            key={mark}
            className="absolute bottom-(--at) left-[20px] hidden translate-y-1/2 text-ink-muted @5xl:block"
            style={{ '--at': share(mark) } as CSSProperties}
          >
            {commas(mark)}
          </span>
        ))}
      <span className="text-right font-medium text-ink-bright motion-safe:transition-all motion-safe:duration-(--motion-unroll) @5xl:absolute @5xl:bottom-[calc(var(--total)+4px)] @5xl:left-0 @5xl:w-full @5xl:text-center">
        {commas(total)}
      </span>
      {apart && (
        <span
          className={`flex items-center gap-[8px] whitespace-nowrap text-gold @5xl:absolute @5xl:inset-x-[16%] @5xl:bottom-[calc(var(--total)+30px)] @5xl:h-(--apart) @5xl:flex-col @5xl:justify-center @5xl:gap-0 @5xl:border @5xl:border-dashed @5xl:border-gold/80 @5xl:px-[4px] @5xl:text-center @5xl:whitespace-normal ${on ? '' : 'invisible'}`}
          style={{ '--apart': share(apart) } as CSSProperties}
        >
          <span className="flex h-[20px] w-(--apart) flex-none items-center justify-center border border-dashed border-gold/80 @5xl:block @5xl:h-auto @5xl:w-auto @5xl:border-0">
            {commas(apart)}
          </span>
          IN ITS OWN WINDOW
        </span>
      )}
    </div>
  )
}

function Session() {
  const [off, setOff] = useState<ReadonlySet<FittingId>>(() => new Set())
  const levels = gauge(off)

  const flip = (id: FittingId) =>
    setOff((was) => {
      const next = new Set(was)
      if (!next.delete(id)) next.add(id)
      return next
    })

  return (
    <div>
      <div className="mb-[18px] flex flex-col gap-x-[32px] gap-y-[6px] @2xl:flex-row">
        <div className="@2xl:flex-1">
          <PlateCaption className="mb-[4px]">ONE SESSION, FIVE ADD-ONS</PlateCaption>
          <p className="font-body text-note text-ink-body">
            Switch one off to see the session without it. The gauge shows the window’s first{' '}
            {commas(FULL)} tokens.
          </p>
        </div>
        {/* A set width, so a longer number never wraps the sentence beside it. */}
        <p
          role="status"
          className="font-mono text-label tracking-[.06em] text-ink-muted @2xl:w-[200px] @2xl:text-right"
        >
          <span className="font-medium text-gold">
            {commas(levels[levels.length - 1].total)} TOKENS
          </span>{' '}
          BY THE END
        </p>
      </div>
      <ol className="@5xl:grid @5xl:grid-cols-5 @5xl:grid-rows-[auto_auto_auto]">
        {FITTINGS.map((fitting, i) => {
          const on = !off.has(fitting.id)
          return (
            <li
              key={fitting.id}
              className="grid gap-x-[28px] gap-y-[10px] border-t border-ink-nav/18 py-[16px] @2xl:grid-cols-[250px_minmax(0,1fr)] @5xl:row-span-3 @5xl:grid-cols-1 @5xl:grid-rows-subgrid @5xl:gap-0 @5xl:border-t-0 @5xl:py-0"
            >
              <FittingSwitch fitting={fitting} on={on} onSwitch={() => flip(fitting.id)} />
              <Stop fitting={fitting} on={on} level={levels[i]} />
              <Gauge fitting={fitting} on={on} level={levels[i]} first={i === 0} />
            </li>
          )
        })}
      </ol>
      <div
        aria-hidden="true"
        className="mt-[14px] flex flex-wrap gap-x-[26px] gap-y-[6px] font-mono text-label text-ink-muted"
      >
        <span className="flex items-center gap-[9px]">
          <span className="h-[11px] w-[18px] bg-gold" />
          added at this stop
        </span>
        <span className="flex items-center gap-[9px]">
          <span className="h-[11px] w-[18px] bg-blue/60" />
          there already
        </span>
      </div>
    </div>
  )
}

/** Where each of the four lives inside a plugin. */
const PACKED: ReadonlyArray<{ id: FittingId; name: string; path: string }> = [
  { id: 'server', name: 'MCP server', path: '.mcp.json' },
  { id: 'subagent', name: 'Subagent', path: 'agents/scout.md' },
  { id: 'hook', name: 'Hook', path: 'hooks/hooks.json' },
  { id: 'skill', name: 'Skill', path: 'skills/release-notes/SKILL.md' },
]

const SHIPPING: ReadonlyArray<Route> = [
  { from: 'project', to: 'crate' },
  { from: 'crate', to: 'marketplace' },
  { from: 'marketplace', to: 'second' },
]

interface QuayProps {
  id: string
  name: string
  className?: string
  children: ReactNode
}

function Quay({ id, name, className = '', children }: QuayProps) {
  return (
    <div
      data-station={id}
      className={`rounded-[3px] border border-gold/35 bg-card px-[14px] py-[13px] ${className}`}
    >
      <h4 className="mb-[4px] font-mono text-label font-medium tracking-[.08em] text-gold">
        {name}
      </h4>
      <div className="font-body text-note text-ink-body">{children}</div>
    </div>
  )
}

function Packing() {
  return (
    <div className="border-t border-gold/30 pt-[24px]">
      <PlateCaption className="mb-[6px]">FOUR OF THE FIVE, PACKED AS ONE PLUGIN</PlateCaption>
      <p className="mb-[20px] max-w-[76ch] font-body text-note text-ink-body">
        A second project needs the same setup. A plugin is a folder that holds it, so the whole set
        goes in with one command, and comes out with one.
      </p>
      <RouteDiagram
        routes={SHIPPING}
        className="grid gap-[34px] @2xl:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] @5xl:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)_minmax(0,1fr)_minmax(0,1fr)] @5xl:items-center @5xl:gap-[38px]"
      >
        <Quay id="project" name="THIS PROJECT" className="@2xl:self-center">
          The project file stays here. It describes this one project, and a plugin has no place for
          it.
        </Quay>
        <div
          data-station="crate"
          className="border-[1.5px] border-gold bg-card *:relative *:px-[26px] *:before:absolute *:before:inset-y-0 *:before:left-0 *:before:w-[13px] *:before:border-r *:before:border-gold/35 *:after:absolute *:after:inset-y-0 *:after:right-0 *:after:w-[13px] *:after:border-l *:after:border-gold/35"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-x-[12px] py-[9px]">
            <h4 className="font-mono text-label font-medium tracking-[.08em] text-gold">
              RELEASE-KIT
            </h4>
            <span className="font-mono text-label tracking-[.08em] text-ink-muted">A PLUGIN</span>
          </div>
          {PACKED.map(({ id, name, path }) => (
            <div key={id} className="flex items-center gap-[12px] border-t border-gold/35 py-[7px]">
              <Glyph id={id} className="h-[30px] w-[30px] flex-none stroke-gold" />
              <span className="min-w-0">
                <span className="block font-display text-[16px] leading-[1.3] font-medium text-ink-bright">
                  {name}
                </span>
                <span className="block font-mono text-label text-ink-muted">{path}</span>
              </span>
            </div>
          ))}
        </div>
        <Quay id="marketplace" name="MARKETPLACE" className="@2xl:col-start-2 @5xl:col-start-auto">
          A catalog of plugins. You add it once, then install from it by name.
        </Quay>
        <Quay
          id="second"
          name="ANOTHER PROJECT"
          className="@2xl:col-start-1 @2xl:row-start-2 @2xl:self-center @5xl:col-start-auto @5xl:row-start-auto"
        >
          It keeps a project file of its own. The other four arrive together.
        </Quay>
      </RouteDiagram>
    </div>
  )
}

const NOTES: ReadonlyArray<{ heading: string; body: ReactNode }> = [
  {
    heading: 'PACKED, NOT LIGHTER',
    body: 'While a plugin is on, the name and description of every skill and subagent in it load in every session, used or not. Switch off the ones you don’t need.',
  },
  {
    heading: 'LOOK INSIDE FIRST',
    body: 'Its hooks, and any server it starts, are programs that run on your computer as you. The rules that hold the model back don’t hold them. Read a plugin before you install it.',
  },
  {
    heading: 'ONE IDEA, TWO FORMATS',
    body: 'Agent Plugins is an open format for skills, servers and hooks. VS Code, Cursor and Codex are among the apps that read it. Claude Code has a format of its own, which can hold subagents too.',
  },
  {
    heading: 'IN CLAUDE CODE',
    body: (
      <>
        Type /plugin to browse, install and switch off. To try one you are still making, start with{' '}
        <span className="whitespace-nowrap">claude --plugin-dir</span> and its folder.
      </>
    ),
  },
]

export function PlateX() {
  return (
    <PlateSheet label="Plate X — Extensions">
      <PlateTitleRow no="PLATE X" title="The Chandlery" subject="SUBJECT · EXTENSIONS" />
      <PlateLede>
        A chandlery sells the gear that fits a ship out for its next voyage. An agent can be fitted
        out too, with five kinds of add-on. Each one reaches the model at a different moment, and
        that decides how much of the context window it takes.
      </PlateLede>

      <Session />
      <Packing />

      <div className="grid gap-x-[32px] gap-y-[20px] border-t border-gold/30 pt-[22px] @2xl:grid-cols-2 @5xl:grid-cols-4">
        {NOTES.map(({ heading, body }) => (
          <div key={heading}>
            <PlateCaption className="mb-[7px]">{heading}</PlateCaption>
            <p className="font-body text-note text-ink-body">{body}</p>
          </div>
        ))}
      </div>

      <Sounding
        plate="plate-x"
        teaser="What five servers cost before you ask for anything, and when a skill beats a subagent."
        example={{
          title: 'Five servers, before the first question',
          body: (
            <>
              <p>
                Every tool on a server comes with a full description of what it does and what to
                give it. Anthropic’s docs size up a typical set of five servers: GitHub, Slack,
                Sentry, Grafana and Splunk.
              </p>
              <ScaleBars
                bars={[
                  { label: 'Every tool, up front', value: 55_000, display: '55,000' },
                  {
                    label: 'Looked up when needed',
                    value: 8250,
                    display: '< 8,250',
                    highlight: true,
                  },
                ]}
              />
              <p>
                With tool search, the app holds the descriptions back, and the model looks up the
                three to five it needs. That typically cuts the total by over 85 percent. It helps
                the model choose, too: with more than 30 to 50 tools in view, it gets worse at
                picking the right one.
              </p>
              <p>Claude Code does this by default.</p>
            </>
          ),
        }}
        tradeOff={{
          title: 'In this window, or in its own',
          body: (
            <>
              <p>
                A skill and a subagent can hold the same know-how. What differs is where the work
                happens. A skill’s steps run here: you see each one and can step in, and everything
                it reads stays in the window. A subagent works out of sight, and only its report
                comes back.
              </p>
              <p>
                Its tokens aren’t saved, though. They are spent in another window, and still count
                toward your usage. So use a skill for work you want to watch, and a subagent for a
                search whose details nobody will need again.
              </p>
            </>
          ),
        }}
        figures="The bug, release-kit and the token counts on the gauge are made up, at about the sizes in the Claude Code docs’ example, which is illustrative too. The gauge leaves out the work itself, which takes room too. The 55,000 tokens, the 85 percent and the 30 to 50 tools are Anthropic’s published figures."
      />

      <PlateFooter left={<Reviewed plate="plate-x" />} right="PACK LIGHT" />
    </PlateSheet>
  )
}
