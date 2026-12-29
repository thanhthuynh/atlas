import { useState } from 'react'
import {
  PlateSheet,
  PlateTitleRow,
  PlateLede,
  PlateCaption,
  PlateFooter,
} from '@/components/PlateSheet'
import { ChipGroup, ControlStrip, Dial } from '@/components/controls'
import { ScaleBars } from '@/components/ScaleBars'
import { Reviewed, Sounding } from '@/components/Sounding'
import {
  COMPACTION_MARKS,
  MAX_TURNS,
  SMALL_MARK,
  TURN,
  sessionAfter,
  type CompactionSetting,
  type WindowState,
} from '@/plates/contextWindow'
import { commas } from '@/plates/format'

/**
 * Plate I — The Boundaries of Memory (Context window).
 *
 * The same session in a million-token window and a 200K one, both drawn to one
 * scale. The reader adds turns of work and watches each fill, then compact.
 */

// 45° gold hatch for the summary — exact repeating gradient from the design
// reference; Tailwind can't express this cleanly as a utility.
const HATCH = {
  background:
    'repeating-linear-gradient(45deg, rgba(216,166,87,.7) 0 2px, rgba(216,166,87,.12) 2px 7px)',
} as const

/** The scale both windows share, in thousands of tokens. */
const SCALE = 1000

const PARTS = [
  { key: 'standing', name: 'Instructions and tools', fill: 'bg-gold' },
  { key: 'summary', name: 'Summary of older turns', fill: '', style: HATCH },
  { key: 'files', name: 'Files and tool results', fill: 'bg-blue' },
  { key: 'talk', name: 'Messages and replies', fill: 'bg-gold/50' },
] as const

const AXIS = [
  { at: 0, label: '0', align: '' },
  { at: 25, label: '250K', align: '-translate-x-1/2' },
  { at: 50, label: '500K', align: '-translate-x-1/2' },
  { at: 75, label: '750K', align: '-translate-x-1/2' },
  { at: 100, label: '1M', align: '-translate-x-full' },
] as const

const COMPACTION_SETTINGS: ReadonlyArray<{ value: CompactionSetting; label: string }> = [
  { value: '400K', label: 'NEAR 400K' },
  { value: '1M', label: 'WHEN FULL' },
]

const COMPACTED = ['not compacted yet', 'compacted once', 'compacted twice']
const compacted = ({ compactions }: WindowState) =>
  COMPACTED[compactions] ?? `compacted ${compactions} times`

interface WindowBarProps {
  /** Window size, in thousands of tokens. */
  size: number
  mark: number
  state: WindowState
  /** Which side of its mark the label sits on. */
  markLabelAt: string
}

/** One window, true to scale, with the mark where it compacts. */
function WindowBar({ size, mark, state, markLabelAt }: WindowBarProps) {
  const share = (tokens: number) => `${(tokens / size) * 100}%`
  return (
    <div aria-hidden="true" className="relative pt-[24px]">
      <span
        className={`absolute top-0 font-mono text-label whitespace-nowrap text-ink-soft ${markLabelAt}`}
        style={{ left: share(mark) }}
      >
        compacts at {mark}K
      </span>
      <span
        className="absolute top-[3px] bottom-0 border-l border-dashed border-ink-bright/70"
        style={{ left: share(mark) }}
      />
      <div className="flex h-[56px] overflow-hidden rounded-[2px] border border-gold/45 bg-gold/6 @2xl:h-[64px]">
        {PARTS.map((part) => (
          <div
            key={part.key}
            data-part={part.key}
            className={`flex-none transition-[width] duration-300 motion-reduce:transition-none ${part.fill}`}
            style={{ width: share(state[part.key]), ...('style' in part ? part.style : {}) }}
          />
        ))}
      </div>
    </div>
  )
}

interface WindowHeadingProps {
  name: string
  state: WindowState
  className?: string
}

function WindowHeading({ name, state, className = '' }: WindowHeadingProps) {
  return (
    <div className={`flex flex-wrap items-baseline gap-x-[14px] ${className}`}>
      <h3 className="font-display text-[18px] leading-[1.4] font-medium text-ink-bright">{name}</h3>
      <p className="font-mono text-label text-ink-muted">
        <span className="font-medium text-gold">{state.used}K</span> used, {compacted(state)}
      </p>
    </div>
  )
}

const amount = (thousands: number) => (thousands === 0 ? '0' : `${thousands}K`)

/** What fills each window, and the key to the bars' colours. */
function Contents({ large, small }: { large: WindowState; small: WindowState }) {
  const cell = 'py-[6px] text-right font-mono text-[13px]'
  return (
    <table className="w-full border-collapse">
      <thead>
        <tr className="font-mono text-label tracking-[.1em] text-ink-muted">
          <th scope="col" className="pb-[6px] text-left font-medium">
            WHAT FILLS IT
          </th>
          <th scope="col" className="w-[64px] pb-[6px] text-right font-medium">
            1M
          </th>
          <th scope="col" className="w-[64px] pb-[6px] text-right font-medium">
            200K
          </th>
        </tr>
      </thead>
      <tbody>
        {PARTS.map((part) => (
          <tr key={part.key} className="border-t border-ink-nav/18">
            <th scope="row" className="py-[6px] text-left font-body text-note font-normal">
              <span className="flex items-center gap-[12px] text-ink-body">
                <span
                  aria-hidden="true"
                  className={`h-[12px] w-[12px] flex-none rounded-[2px] border border-gold/45 ${part.fill}`}
                  style={'style' in part ? part.style : undefined}
                />
                {part.name}
              </span>
            </th>
            <td className={`${cell} text-ink-bright`}>{amount(large[part.key])}</td>
            <td className={`${cell} text-ink-bright`}>{amount(small[part.key])}</td>
          </tr>
        ))}
        <tr className="border-t border-ink-nav/18">
          <th scope="row" className="py-[6px] text-left font-body text-note font-normal">
            <span className="flex items-center gap-[12px] text-ink-muted">
              <span
                aria-hidden="true"
                className="h-[12px] w-[12px] flex-none rounded-[2px] border border-gold/45 bg-gold/6"
              />
              Still open
            </span>
          </th>
          <td className={`${cell} text-ink-muted`}>{amount(1000 - large.used)}</td>
          <td className={`${cell} text-ink-muted`}>{amount(200 - small.used)}</td>
        </tr>
      </tbody>
    </table>
  )
}

const NOTES = [
  {
    heading: 'WHAT COUNTS',
    body: 'Instructions, tool definitions, files, every message and the reply being written all draw on this one budget.',
  },
  {
    heading: 'WHEN IT FILLS',
    body: 'Near a set mark, older turns are compacted: swapped for a short summary. Detail goes missing, so keep anything that must last in a file.',
  },
  {
    heading: 'CONTEXT ROT',
    body: 'More is not always better. As a window fills, models get worse at recalling what is in it, long before it is full.',
  },
  {
    heading: 'PROMPT CACHING',
    body: 'Every turn sends the whole window again. A cache keeps the unchanged start ready, so re-reading it costs a small part of the price.',
  },
] as const

/** The sounding's worked example: a fixed start, sent again on every turn. */
const CACHE_EXAMPLE = (() => {
  // Published Claude prices relative to normal input (see sources.data.ts).
  const WRITE = 1.25
  const READ = 0.1
  const start = 50_000
  const turns = 20
  const uncached = start * turns
  const cached = start * WRITE + start * READ * (turns - 1)
  return { start, turns, uncached, cached, saved: Math.round((1 - cached / uncached) * 100) }
})()

export function PlateI() {
  const [turns, setTurns] = useState(16)
  const [setting, setSetting] = useState<CompactionSetting>('400K')
  const mark = COMPACTION_MARKS[setting]
  const large = sessionAfter(turns, mark)
  const small = sessionAfter(turns, SMALL_MARK)

  return (
    <PlateSheet label="Plate I — Context Window">
      <PlateTitleRow
        no={'PLATE\u00A0I'}
        title="The Boundaries of Memory"
        subject="SUBJECT · CONTEXT"
      />
      <PlateLede>
        A model can only work with what is in its context window: a million tokens on many current
        models, 200,000 on others. Here both do the same work, drawn to one scale. Add turns and
        watch each window fill, then compact.
      </PlateLede>

      <div>
        <ControlStrip>
          <Dial
            label="TURNS OF WORK"
            name="Turns of work"
            value={turns}
            display={String(turns)}
            valueText={`${turns} turns. 1M window: ${large.used}K used, ${compacted(large)}. 200K window: ${small.used}K used, ${compacted(small)}.`}
            min={0}
            max={MAX_TURNS}
            step={1}
            long
            onChange={setTurns}
          />
          <ChipGroup
            label="COMPACT THE 1M WINDOW"
            options={COMPACTION_SETTINGS}
            value={setting}
            onChange={setSetting}
            event="cta-plate-control"
          />
        </ControlStrip>
        <p className="mt-[12px] font-body text-note text-ink-muted @2xl:text-center">
          One turn is one request and all the work it sets off. Here each adds{' '}
          {TURN.files + TURN.talk}K tokens.
        </p>
      </div>

      <div>
        <WindowHeading name="1M window" state={large} className="mb-[10px]" />
        <WindowBar
          size={SCALE}
          mark={mark}
          state={large}
          markLabelAt={mark > SCALE / 2 ? '-translate-x-full pr-[8px]' : 'pl-[8px]'}
        />
        <div
          aria-hidden="true"
          className="relative mt-[6px] h-[18px] font-mono text-label text-ink-faint"
        >
          {AXIS.map(({ at, label, align }) => (
            <span key={at} className={`absolute ${align}`} style={{ left: `${at}%` }}>
              {label}
            </span>
          ))}
        </div>
      </div>

      <div className="grid gap-y-[24px] @2xl:grid-cols-[20%_1fr]">
        <div>
          <WindowHeading
            name="200K window"
            state={small}
            className="mb-[10px] @2xl:flex-col @2xl:items-start"
          />
          {/* A fifth of the bar above, whatever the sheet's width. */}
          <div className="w-1/5 @2xl:w-full">
            <WindowBar
              size={200}
              mark={SMALL_MARK}
              state={small}
              markLabelAt="pl-[8px] @2xl:-translate-x-full @2xl:pr-[8px] @2xl:pl-0"
            />
          </div>
        </div>
        <div className="@2xl:pl-[44px] @5xl:pl-[72px]">
          <Contents large={large} small={small} />
        </div>
      </div>

      <div className="grid gap-x-[32px] gap-y-[20px] border-t border-gold/30 pt-[22px] @2xl:grid-cols-2 @5xl:grid-cols-4">
        {NOTES.map((note) => (
          <div key={note.heading}>
            <PlateCaption className="mb-[7px]">{note.heading}</PlateCaption>
            <p className="font-body text-note text-ink-body">{note.body}</p>
          </div>
        ))}
      </div>

      <Sounding
        plate="plate-i"
        teaser="What a cache saves over 20 turns, and why a bigger window isn't simply better."
        example={{
          title: `Reading the same ${commas(CACHE_EXAMPLE.start)} tokens ${CACHE_EXAMPLE.turns} times`,
          body: (
            <>
              <p>
                Say a session opens with {commas(CACHE_EXAMPLE.start)} tokens that never change:
                instructions, tools, a long document. Each of its {CACHE_EXAMPLE.turns} turns sends
                them again. With a cache, the first turn stores them at 1.25 times the normal price,
                and the other {CACHE_EXAMPLE.turns - 1} read them back at a tenth of it, or less on
                some newer models.
              </p>
              <ScaleBars
                bars={[
                  {
                    label: 'Without a cache',
                    value: CACHE_EXAMPLE.uncached,
                    display: commas(CACHE_EXAMPLE.uncached),
                  },
                  {
                    label: 'With a cache',
                    value: CACHE_EXAMPLE.cached,
                    display: commas(CACHE_EXAMPLE.cached),
                    highlight: true,
                  },
                ]}
              />
              <p>
                Counted in tokens at the normal price, that is {CACHE_EXAMPLE.saved}% less. A cache
                only covers an unbroken start, though. Change one line near the top and everything
                after it is stored again, so keep what changes, such as today&apos;s date, near the
                end.
              </p>
            </>
          ),
        }}
        tradeOff={{
          title: 'A longer view, or a sharper one',
          body: (
            <>
              <p>
                Compact late and more of the original stays in view, but every turn re-reads more
                and recall slips. Claude Code can fill the whole million tokens, yet by default it
                compacts near 400K to keep long sessions cheaper.
              </p>
              <p>
                Whatever the size, put what matters most at the start or the end. A 2023 study found
                models missed details most often in the middle.
              </p>
            </>
          ),
        }}
        figures="The window sizes, the 367K and 967K marks and the cache prices are published by the sources below. What a turn adds, the size of a summary and the 200K window's mark are made up for the drawing."
      />

      <PlateFooter left={<Reviewed plate="plate-i" />} right="BOTH WINDOWS DRAWN TO ONE SCALE" />
    </PlateSheet>
  )
}
