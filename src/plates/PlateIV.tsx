import { useState, type ReactNode } from 'react'
import {
  PlateSheet,
  PlateTitleRow,
  PlateLede,
  PlateFooter,
  PlatePanel,
} from '@/components/PlateSheet'
import { ChipGroup } from '@/components/controls'
import type { Route } from '@/components/plotRoutes'
import { RouteDiagram } from '@/components/RouteDiagram'
import { ScaleBars } from '@/components/ScaleBars'
import { Reviewed, Sounding } from '@/components/Sounding'
import { commas } from '@/plates/format'

/**
 * Plate IV — The Inference Passage.
 *
 * Seven stations on a dashed gold route, across a wide sheet or down a narrow
 * one, with a blue loop from Sampling back to Embedding: one lap per token.
 * Below it, what an effort setting does to the number of laps.
 */

const PASSAGE: ReadonlyArray<Route> = [
  { from: 's1', to: 's2' },
  { from: 's2', to: 's3' },
  { from: 's3', to: 's4' },
  { from: 's4', to: 's5' },
  { from: 's5', to: 's6' },
  { from: 's6', to: 's7' },
  { from: 's6', to: 's3', kind: 'return' },
]

/** Glyph-card frame: 118×92, narrower only where a small phone needs the room. */
const GLYPH_FRAME = 'h-[92px] w-full rounded-[2px] border @5xl:w-[118px]'
const GLYPH_CARD = `${GLYPH_FRAME} border-gold/16 bg-panel/30`

function PromptGlyph() {
  return (
    <div className={`${GLYPH_CARD} flex items-center p-[14px]`}>
      <div className="flex w-full flex-col gap-[8px]">
        <div className="h-[5px] w-[88%] rounded-[2px] bg-ink-bright/60" />
        <div className="h-[5px] w-[60%] rounded-[2px] bg-ink-bright/40" />
        <div className="h-[5px] w-[74%] rounded-[2px] bg-ink-bright/40" />
      </div>
    </div>
  )
}

// Token-chip widths + gold/blue alternation — illustrative — design-reference values, not measured
const TOKEN_CHIPS: ReadonlyArray<{ width: string; hue: string }> = [
  { width: 'w-[30px]', hue: 'bg-gold' },
  { width: 'w-[18px]', hue: 'bg-blue' },
  { width: 'w-[24px]', hue: 'bg-gold' },
  { width: 'w-[32px]', hue: 'bg-blue' },
  { width: 'w-[14px]', hue: 'bg-gold' },
]

function TokenizationGlyph() {
  return (
    <div className={`${GLYPH_CARD} flex items-center justify-center p-[12px]`}>
      <div className="flex flex-wrap justify-center gap-[6px]">
        {TOKEN_CHIPS.map((chip, i) => (
          <span key={i} className={`h-[15px] rounded-[3px] ${chip.width} ${chip.hue}`} />
        ))}
      </div>
    </div>
  )
}

// 4×4 embedding heat grid — illustrative — design-reference values, not measured
const EMBED_HEAT_CELLS: ReadonlyArray<string> = [
  'bg-gold/85',
  'bg-blue/55',
  'bg-gold/35',
  'bg-gold/70',
  'bg-blue/70',
  'bg-gold/50',
  'bg-gold/90',
  'bg-blue/40',
  'bg-gold/45',
  'bg-gold/75',
  'bg-blue/60',
  'bg-gold/30',
  'bg-gold/60',
  'bg-blue/50',
  'bg-gold/80',
  'bg-gold/40',
]

// 4×4 causal attention grid — illustrative — design-reference values, not measured
const ATTENTION_HEAT_CELLS: ReadonlyArray<string> = [
  'bg-gold/85',
  'bg-gold/5',
  'bg-gold/5',
  'bg-gold/5',
  'bg-gold/45',
  'bg-gold/80',
  'bg-gold/5',
  'bg-gold/5',
  'bg-gold/30',
  'bg-gold/55',
  'bg-gold/90',
  'bg-gold/5',
  'bg-gold/35',
  'bg-gold/40',
  'bg-gold/60',
  'bg-gold/85',
]

function HeatGridGlyph({ cells }: { cells: ReadonlyArray<string> }) {
  return (
    <div className={`${GLYPH_CARD} flex items-center justify-center`}>
      <div className="grid grid-cols-[repeat(4,14px)] gap-[4px]">
        {cells.map((hue, i) => (
          <span key={i} className={`h-[14px] w-[14px] rounded-[2px] ${hue}`} />
        ))}
      </div>
    </div>
  )
}

// Ranked probability bars — illustrative — design-reference values, not measured
const PREDICTION_BARS: ReadonlyArray<{ width: string; fill: string }> = [
  { width: 'w-[92%]', fill: 'bg-gold' },
  { width: 'w-[54%]', fill: 'bg-gold' },
  { width: 'w-[30%]', fill: 'bg-gold/60' },
  { width: 'w-[16%]', fill: 'bg-gold/60' },
]

function PredictionGlyph() {
  return (
    <div className={`${GLYPH_CARD} flex items-center p-[14px]`}>
      <div className="flex w-full flex-col gap-[9px]">
        {PREDICTION_BARS.map((bar, i) => (
          <div key={i} className="h-[7px] rounded-[1px] bg-gold/12">
            <div className={`h-full rounded-[1px] ${bar.width} ${bar.fill}`} />
          </div>
        ))}
      </div>
    </div>
  )
}

function SamplingGlyph() {
  return (
    <div className={`${GLYPH_CARD} flex items-center p-[14px]`}>
      <div className="flex w-full flex-col gap-[9px]">
        <div className="flex items-center gap-[7px]">
          <div className="h-[7px] flex-1 rounded-[1px] bg-gold" />
          <div className="h-[7px] w-[7px] flex-none rotate-45 bg-gold" />
        </div>
        <div className="mr-[14px] h-[7px] rounded-[1px] bg-gold/18" />
        <div className="mr-[14px] h-[7px] rounded-[1px] bg-gold/18" />
        <div className="mr-[14px] h-[7px] rounded-[1px] bg-gold/18" />
      </div>
    </div>
  )
}

function OutputGlyph() {
  return (
    <div className={`${GLYPH_FRAME} flex items-center border-gold/30 bg-gold/7 p-[14px]`}>
      <div className="flex w-full flex-col gap-[8px]">
        <div className="h-[5px] w-[82%] rounded-[2px] bg-gold/80" />
        <div className="h-[5px] w-[66%] rounded-[2px] bg-gold/60" />
        <div className="flex items-center gap-[5px]">
          <div className="h-[5px] w-[48%] rounded-[2px] bg-gold/60" />
          <div className="h-[11px] w-[6px] bg-gold" />
        </div>
      </div>
    </div>
  )
}

interface StationProps {
  /** 1–7: the stop on the route. */
  station: number
  name: string
  caption: ReactNode
  /** Terminus station: filled gold dot + gold name. */
  terminus?: boolean
  children: ReactNode
}

function Station({ station, name, caption, terminus = false, children }: StationProps) {
  return (
    <li className="relative grid grid-cols-[15px_minmax(0,118px)_minmax(min-content,1fr)] items-center gap-x-[16px] @2xl:gap-x-[28px] @5xl:flex @5xl:flex-1 @5xl:flex-col @5xl:px-[4px] @5xl:text-center">
      <div
        data-station={`s${station}`}
        className={`row-span-2 h-[15px] w-[15px] rounded-full border-2 border-gold @5xl:mb-[18px] ${
          terminus ? 'bg-gold' : 'bg-sheet'
        }`}
      />
      <div className="col-start-3 self-end @5xl:mb-[12px] @5xl:self-auto">
        <div className="font-mono text-label font-medium tracking-[.1em] text-gold">
          {`ST. 0${station}`}
        </div>
        <div
          className={`font-display text-[18px] leading-[1.4] font-medium ${
            terminus ? 'text-gold' : 'text-ink-bright'
          }`}
        >
          {name}
        </div>
      </div>
      <div className="col-start-2 row-span-2 row-start-1">{children}</div>
      <div className="col-start-3 self-start font-body text-note text-ink-soft @5xl:mt-[12px]">
        {caption}
      </div>
    </li>
  )
}

type Effort = 'low' | 'medium' | 'high' | 'xhigh' | 'max'

const EFFORTS: ReadonlyArray<{ value: Effort; label: string }> = [
  { value: 'low', label: 'LOW' },
  { value: 'medium', label: 'MEDIUM' },
  { value: 'high', label: 'HIGH' },
  { value: 'xhigh', label: 'XHIGH' },
  { value: 'max', label: 'MAX' },
]

// Tokens written at each setting — illustrative, not measured
const WRITTEN: Readonly<Record<Effort, { thinking: number; answer: number }>> = {
  low: { thinking: 0, answer: 100 },
  medium: { thinking: 300, answer: 125 },
  high: { thinking: 800, answer: 150 },
  xhigh: { thinking: 1500, answer: 175 },
  max: { thinking: 2400, answer: 200 },
}

/** Tokens one square stands for. */
const PER_SQUARE = 25
/** Enough squares for the longest reply, so the chart never changes size. */
const SQUARES = (WRITTEN.max.thinking + WRITTEN.max.answer) / PER_SQUARE

const THINKING_MARK = 'border-[1.5px] border-gold/80'
const ANSWER_MARK = 'bg-gold'

/** What an effort setting does: more laps before the answer starts. */
function EffortPanel() {
  const [effort, setEffort] = useState<Effort>('high')
  const { thinking, answer } = WRITTEN[effort]
  const answerFrom = thinking / PER_SQUARE
  const answerTo = answerFrom + answer / PER_SQUARE

  const row = 'flex items-baseline justify-between gap-x-[10px] py-[7px]'
  const term = 'flex items-baseline gap-x-[10px] font-body text-note text-ink-soft'
  const figure = 'font-mono text-[14px] font-medium text-ink-bright'
  const key = 'h-[11px] w-[11px] rounded-[2px]'

  return (
    <PlatePanel caption="WHAT THE LAPS WRITE">
      <div className="grid gap-x-[44px] gap-y-[18px] @5xl:grid-cols-[auto_minmax(0,1fr)]">
        <div className="flex flex-col gap-[18px]">
          <ChipGroup
            label="EFFORT"
            options={EFFORTS}
            value={effort}
            onChange={setEffort}
            event="cta-plate-control"
          />
          <div
            aria-hidden="true"
            className="grid grid-cols-[repeat(13,minmax(0,14px))] gap-[5px] @2xl:grid-cols-[repeat(26,14px)]"
          >
            {Array.from({ length: SQUARES }, (_, i) => (
              <span
                key={i}
                className={`aspect-square rounded-[2px] ${
                  i < answerFrom ? THINKING_MARK : i < answerTo ? ANSWER_MARK : 'bg-gold/5'
                }`}
              />
            ))}
          </div>
          <p className="-mt-[8px] font-mono text-label text-ink-muted">
            {`1 square = ${PER_SQUARE} tokens = ${PER_SQUARE} laps`}
          </p>
        </div>

        <div className="grid content-start gap-x-[44px] gap-y-[14px] @2xl:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] @5xl:grid-cols-1">
          <div role="status">
            <dl className="divide-y divide-ink-nav/18">
              <div className={row}>
                <dt className={term}>
                  <span aria-hidden="true" className={`${key} ${THINKING_MARK}`} />
                  Thinking
                </dt>
                <dd className={figure}>{commas(thinking)}</dd>
              </div>
              <div className={row}>
                <dt className={term}>
                  <span aria-hidden="true" className={`${key} ${ANSWER_MARK}`} />
                  Answer
                </dt>
                <dd className={figure}>{commas(answer)}</dd>
              </div>
              <div className={row}>
                <dt className={term}>Laps in all</dt>
                <dd className="font-mono text-[14px] font-medium text-gold">
                  {commas(thinking + answer)}
                </dd>
              </div>
            </dl>
          </div>
          <p className="font-body text-note text-ink-body">
            Thinking is written the same way as the answer, one token per lap, but on a scratch
            page. Ask when a train gets in, and the page may read{' '}
            <span className="text-ink-bright italic">
              “9:40 plus 3 hours is 12:40, plus 35 minutes is 13:15”
            </span>{' '}
            before the answer says{' '}
            <span className="text-ink-bright italic">“It arrives at 13:15.”</span>
          </p>
        </div>
      </div>
    </PlatePanel>
  )
}

// illustrative — a made-up speed, the same one Plate IV·Detail shows
const TOKENS_PER_SECOND = 84
const seconds = (tokens: number) => `${(tokens / TOKENS_PER_SECOND).toFixed(1)} s`

export function PlateIV() {
  const { thinking, answer } = WRITTEN.high
  const laps = thinking + answer

  return (
    <PlateSheet label="Plate IV — Inference Passage">
      <PlateTitleRow no="PLATE IV" title="The Inference Passage" subject="PROJ. TRANSFORMER" />
      <PlateLede>
        A model writes one token at a time. Each lap of stations 03 to 06 draws one token, and that
        token goes back in before the next lap begins.
      </PlateLede>

      <RouteDiagram
        routes={PASSAGE}
        className="pl-[26px] @2xl:mx-auto @2xl:w-fit @5xl:w-full @5xl:pt-[52px] @5xl:pl-0"
      >
        <p
          aria-hidden="true"
          // Centered over the loop, which runs from the third column to the sixth.
          className="absolute top-0 left-[57.1%] hidden -translate-x-1/2 font-mono text-label font-medium tracking-[.1em] whitespace-nowrap text-blue @5xl:block"
        >
          EACH NEW TOKEN GOES BACK IN
        </p>
        <ol className="flex flex-col gap-[16px] @5xl:flex-row @5xl:gap-0">
          <Station station={1} name="Prompt" caption="Raw text enters the chart.">
            <PromptGlyph />
          </Station>
          <Station station={2} name="Tokenization" caption="Cut into tokens with IDs.">
            <TokenizationGlyph />
          </Station>
          <Station station={3} name="Embedding" caption="Each token becomes a vector.">
            <HeatGridGlyph cells={EMBED_HEAT_CELLS} />
          </Station>
          <Station station={4} name="Attention" caption="Each token weighs the ones before it.">
            <HeatGridGlyph cells={ATTENTION_HEAT_CELLS} />
          </Station>
          <Station station={5} name="Prediction" caption="Odds over the vocabulary.">
            <PredictionGlyph />
          </Station>
          <Station
            station={6}
            name="Sampling"
            caption={
              <>
                One token is drawn.
                <span className="block text-blue @5xl:sr-only">It goes back to station 03.</span>
              </>
            }
          >
            <SamplingGlyph />
          </Station>
          <Station station={7} name="Output" caption="Reassembled into language." terminus>
            <OutputGlyph />
          </Station>
        </ol>
      </RouteDiagram>

      <EffortPanel />

      <Sounding
        plate="plate-iv"
        teaser="What harder thinking costs in laps, and when it is wasted."
        example={{
          title: 'Counting laps',
          body: (
            <>
              <p>
                At high effort, the drawing above shows {commas(thinking)} tokens of thinking and{' '}
                {commas(answer)} of answer. That is {commas(laps)} laps. At {TOKENS_PER_SECOND}{' '}
                tokens a second, here is how long the reader waits:
              </p>
              <ScaleBars
                bars={[
                  { label: 'The answer alone', value: answer, display: seconds(answer) },
                  {
                    label: 'Thinking, then the answer',
                    value: laps,
                    display: seconds(laps),
                    highlight: true,
                  },
                ]}
              />
              <p>
                Claude bills all {commas(laps)} as output, even though the thinking comes back as a
                summary or not at all.
              </p>
            </>
          ),
        }}
        tradeOff={{
          title: 'Depth, against time and cost',
          body: (
            <>
              <p>
                More effort pays off on work with many steps to get wrong: a proof, a stubborn bug,
                a long plan. On an easy question it mostly adds waiting. The setting is a signal and
                not a budget, so the model still decides how much a question needs, and it shapes
                the whole reply, not only the thinking.
              </p>
              <p>
                Thinking also doesn&apos;t add facts. If the answer isn&apos;t in the model or its
                window, no number of laps will find it. It has to be brought in, as Plate III shows.
              </p>
            </>
          ),
        }}
        figures="The five settings are the ones Claude takes; other models have their own. The token counts and the speed are made up."
      />

      <PlateFooter left={<Reviewed plate="plate-iv" />} right="ONE LAP PER TOKEN" />
    </PlateSheet>
  )
}
