import { Fragment, useState, type ReactNode } from 'react'
import { PlateSheet, PlateTitleRow, PlateLede, PlateFooter } from '@/components/PlateSheet'
import { ChipGroup, ControlStrip, Dial } from '@/components/controls'
import { RouteDiagram } from '@/components/RouteDiagram'
import type { Route } from '@/components/plotRoutes'
import { Reviewed, Sounding } from '@/components/Sounding'
import { CANDIDATE_LOGITS, computeNextToken, drawToken } from '@/plates/nextToken'
import type { Decoding, NextTokenResult } from '@/plates/nextToken'

/**
 * Plate IV·Detail — The Passage, Sounded.
 *
 * The inference passage run with a real prompt ("What is a token?") through
 * seven station cards joined by one dashed gold route. `.passage-grid` in
 * index.css snakes the route across a wide sheet and runs it straight down a
 * phone. The temperature / top-p / decode dials live-recompute the Prediction
 * and Sampling cards via the pure `computeNextToken` math.
 */

const PASSAGE: ReadonlyArray<Route> = [
  { from: 's1', to: 's2' },
  { from: 's2', to: 's3' },
  { from: 's3', to: 's4' },
  { from: 's4', to: 's5' },
  { from: 's5', to: 's6' },
  { from: 's6', to: 's7' },
]

// Worked-example tokenization — illustrative — design-reference values, not measured
const WORKED_TOKENS: ReadonlyArray<{ text: string; id: string; hue: string }> = [
  { text: 'What', id: '3923', hue: 'bg-gold' },
  { text: 'is', id: '374', hue: 'bg-blue' },
  { text: 'a', id: '264', hue: 'bg-gold' },
  { text: 'token', id: '4037', hue: 'bg-blue' },
  { text: '?', id: '30', hue: 'bg-gold' },
]

// Embedding strip, first 32 dims — illustrative — design-reference values, not measured
const EMBED_DIM_BARS: ReadonlyArray<string> = [
  'bg-gold/79',
  'bg-gold/71',
  'bg-blue/45',
  'bg-blue/91',
  'bg-blue/15',
  'bg-gold/87',
  'bg-gold/57',
  'bg-blue/61',
  'bg-blue/85',
  'bg-gold/19',
  'bg-gold/91',
  'bg-gold/41',
  'bg-blue/73',
  'bg-blue/76',
  'bg-gold/37',
  'bg-gold/92',
  'bg-gold/24',
  'bg-blue/83',
  'bg-blue/64',
  'bg-gold/53',
  'bg-gold/88',
  'bg-blue/10',
  'bg-blue/89',
  'bg-blue/49',
  'bg-gold/67',
  'bg-gold/81',
  'bg-blue/28',
  'bg-blue/92',
  'bg-blue/33',
  'bg-gold/79',
  'bg-gold/71',
  'bg-blue/45',
]

const ATTENTION_COLS: ReadonlyArray<string> = ['Wh', 'is', 'a', 'tk', '?']

// 5×5 causal attention weights — illustrative — design-reference values, not measured
const ATTENTION_ROWS: ReadonlyArray<{ label: string; cells: ReadonlyArray<string> }> = [
  { label: 'Wh', cells: ['bg-gold/94', 'bg-gold/4', 'bg-gold/4', 'bg-gold/4', 'bg-gold/4'] },
  { label: 'is', cells: ['bg-gold/44', 'bg-gold/64', 'bg-gold/4', 'bg-gold/4', 'bg-gold/4'] },
  { label: 'a', cells: ['bg-gold/27', 'bg-gold/36', 'bg-gold/58', 'bg-gold/4', 'bg-gold/4'] },
  { label: 'tk', cells: ['bg-gold/24', 'bg-gold/37', 'bg-gold/35', 'bg-gold/40', 'bg-gold/4'] },
  { label: '?', cells: ['bg-gold/23', 'bg-gold/23', 'bg-gold/23', 'bg-gold/36', 'bg-gold/45'] },
]

// How the answer might continue from each first token — illustrative, not model output
const CONTINUATIONS: Readonly<Record<string, string>> = {
  '"A"': 'A token is the smallest piece of text a model reads: a word, or part of one.',
  '"The"': 'The token is the basic unit of text a model reads, often a word or part of one.',
  '"In"': 'In a language model, a token is a small chunk of text: a word, or a piece of one.',
  '"Each"': 'Each token is a small chunk of text, a whole word or part of a longer one.',
  '"Tokens"': 'Tokens are the small chunks of text a model reads: words, or pieces of words.',
  '"Think"': 'Think of a token as a small chunk of text, a whole word or part of one.',
}

/** How many recent draws the Sampling card lists. */
const DRAW_HISTORY = 6

interface DetailCardProps {
  /** 1–7: names the grid area and the stop on the route. */
  station: number
  name: string
  /** Terminus station: filled gold dot. */
  terminus?: boolean
  children: ReactNode
}

function DetailCard({ station, name, terminus = false, children }: DetailCardProps) {
  return (
    <div
      data-station={`s${station}`}
      className="rounded-[3px] border border-gold/22 bg-card px-[16px] py-[14px]"
      style={{ gridArea: `s${station}` }}
    >
      <div className="mb-[10px] flex items-center gap-[9px]">
        <span
          className={`h-[11px] w-[11px] flex-none rounded-full border-2 border-gold ${
            terminus ? 'bg-gold' : ''
          }`}
        />
        <span className="font-mono text-label font-medium tracking-[.06em] text-gold">
          {`ST. 0${station}`}
        </span>
        <h3 className="font-display text-[18px] font-medium text-ink-bright">{name}</h3>
      </div>
      {children}
    </div>
  )
}

function PredictionRows({ rows }: { rows: NextTokenResult['rows'] }) {
  return (
    <div className="flex flex-col gap-[6px]">
      {rows.map((row) => (
        <div
          key={row.tok}
          className={`flex items-center gap-[10px] font-mono text-label ${
            row.inNucleus ? 'text-ink-bright' : 'text-ink-faint'
          }`}
        >
          <span className="w-[64px] font-medium">{row.tok}</span>
          <span className="h-[9px] flex-1 overflow-hidden rounded-[1px] bg-gold/10">
            <span
              className={`block h-full ${row.inNucleus ? 'bg-gold' : 'bg-gold/22'}`}
              // Runtime-computed bar width (p / p_max).
              style={{ width: row.barWidth }}
            />
          </span>
          <span className="w-[32px] text-right">{row.pStr}</span>
        </div>
      ))}
    </div>
  )
}

const READOUT = 'font-mono text-label text-ink-muted'

const DECODINGS: ReadonlyArray<{ value: Decoding; label: string }> = [
  { value: 'Sampling', label: 'SAMPLING' },
  { value: 'Greedy', label: 'GREEDY' },
]

/** The temperature the sounding works through. */
const EXAMPLE_TEMPERATURE = 0.7

const share = (temperature: number) => {
  const [likeliest] = computeNextToken(temperature, 1, 'Sampling').rows
  return `${Math.round((likeliest?.p ?? 0) * 100)}%`
}

/** From raw scores to odds, one step per column. */
function OddsTable() {
  const { rows } = computeNextToken(EXAMPLE_TEMPERATURE, 1, 'Sampling')
  const head = 'pb-[8px] text-right font-medium'
  const cell = 'border-t border-ink-nav/18 py-[7px] text-right'
  return (
    <table className="w-full max-w-[560px] font-mono text-[13px] text-ink-bright">
      <thead>
        <tr className="text-label text-ink-muted">
          <th scope="col" className="pb-[8px] text-left font-medium">
            token
          </th>
          <th scope="col" className={head}>
            score
          </th>
          <th scope="col" className={head}>
            {`÷ ${EXAMPLE_TEMPERATURE}`}
          </th>
          <th scope="col" className={head}>
            exp
          </th>
          <th scope="col" className={head}>
            share
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => {
          const score = CANDIDATE_LOGITS.find(([tok]) => tok === row.tok)?.[1] ?? 0
          const scaled = score / EXAMPLE_TEMPERATURE
          return (
            <tr key={row.tok}>
              <th scope="row" className="border-t border-ink-nav/18 py-[7px] text-left font-medium">
                {row.tok}
              </th>
              <td className={cell}>{score.toFixed(1)}</td>
              <td className={cell}>{scaled.toFixed(2)}</td>
              <td className={cell}>{Math.exp(scaled).toFixed(1)}</td>
              <td className={`${cell} text-gold`}>{`${(row.p * 100).toFixed(1)}%`}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

export function PlateIVDetail() {
  const [temperature, setTemperature] = useState(0.7)
  const [topP, setTopP] = useState(0.95)
  const [decoding, setDecoding] = useState<Decoding>('Sampling')

  // Uniform draw in [0, 1). Starts at 0 — the likeliest token — so first paint
  // is deterministic; DRAW replaces it.
  const [draw, setDraw] = useState(0)
  const [history, setHistory] = useState<ReadonlyArray<string>>([])

  const result = computeNextToken(temperature, topP, decoding)
  const drawnTok = drawToken(result.rows, draw)

  const handleDraw = () => {
    const next = Math.random()
    setDraw(next)
    setHistory((prev) => [...prev, drawToken(result.rows, next)].slice(-DRAW_HISTORY))
  }
  const handleDecoding = (mode: Decoding) => {
    setDecoding(mode)
    setHistory([])
  }

  const handleTemperature = (next: number) => {
    setTemperature(next)
    setHistory([])
  }
  const handleTopP = (next: number) => {
    setTopP(next)
    setHistory([])
  }

  return (
    <PlateSheet label="Plate IV — In Detail">
      <PlateTitleRow
        no="PLATE IV · DETAIL"
        title="The Passage, Sounded"
        subject="EXAMPLE · 1 PROMPT"
      />
      <PlateLede>
        One prompt, <span className="text-ink-bright italic">“What is a token?”</span>, taken
        through all seven stations. Turn the dials and watch stations 05 to 07 respond:{' '}
        <span className="text-ink-bright">temperature</span> evens out the odds or sharpens them,
        and <span className="text-ink-bright">top-p</span> drops the long shots.
      </PlateLede>

      <RouteDiagram routes={PASSAGE} className="passage-grid">
        <DetailCard station={1} name="Prompt">
          <div className="font-mono text-[15px] font-medium text-ink-bright">
            {'"What is a token?"'}
          </div>
          <div className={`mt-[6px] ${READOUT}`}>raw input · 18 chars</div>
        </DetailCard>

        <DetailCard station={2} name="Tokenization">
          <div className="flex flex-wrap items-start gap-[7px]">
            {WORKED_TOKENS.map((token) => (
              <span key={token.id} className="inline-flex flex-col items-center gap-[4px]">
                <span
                  className={`rounded-[3px] px-[9px] py-[3px] font-mono text-[13px] font-medium text-sheet ${token.hue}`}
                >
                  {token.text}
                </span>
                <span className={READOUT}>{token.id}</span>
              </span>
            ))}
          </div>
        </DetailCard>

        <DetailCard station={3} name="Embedding">
          <div className="flex items-center gap-[2px]">
            {EMBED_DIM_BARS.map((hue, i) => (
              <span key={i} className={`h-[22px] min-w-0 flex-1 rounded-[1px] ${hue}`} />
            ))}
          </div>
          <div className={`mt-[7px] ${READOUT}`}>
            first 32 of 4096 dims · <span className="text-gold">+</span>/
            <span className="text-blue">−</span>
          </div>
        </DetailCard>

        <DetailCard station={4} name="Attention">
          <div className={`mb-[12px] ${READOUT}`}>each token weighs the ones before it</div>
          <div className="inline-grid grid-cols-[28px_repeat(5,22px)] items-center gap-[4px]">
            <span />
            {ATTENTION_COLS.map((col) => (
              <span key={col} className={`text-center ${READOUT}`}>
                {col}
              </span>
            ))}
            {ATTENTION_ROWS.map((row) => (
              <Fragment key={row.label}>
                <span className="pr-[4px] text-right font-mono text-label text-ink-soft">
                  {row.label}
                </span>
                {row.cells.map((hue, i) => (
                  <span key={i} className={`h-[22px] w-[22px] rounded-[2px] ${hue}`} />
                ))}
              </Fragment>
            ))}
          </div>
          <div className={`mt-[10px] ${READOUT}`}>rows attend to columns · causal mask</div>
        </DetailCard>

        <ControlStrip style={{ gridArea: 'dials' }}>
          <Dial
            label="TEMPERATURE"
            name="Temperature"
            value={temperature}
            display={result.tempStr}
            min={0}
            max={1.5}
            step={0.05}
            onChange={handleTemperature}
          />
          <Dial
            label="TOP-P"
            name="Top-p"
            value={topP}
            display={result.topPStr}
            min={0.1}
            max={1}
            step={0.05}
            onChange={handleTopP}
          />
          <ChipGroup
            label="DECODE"
            options={DECODINGS}
            value={decoding}
            onChange={handleDecoding}
            event="cta-decode-control"
          />
        </ControlStrip>

        <DetailCard station={5} name="Prediction">
          <div className={`mb-[12px] ${READOUT}`}>
            logits → odds over the vocabulary ·{' '}
            <span className="text-gold">{result.decodeStr}</span>
          </div>
          <PredictionRows rows={result.rows} />
          <div className={`mt-[10px] ${READOUT}`}>{result.nucleusNote}</div>
        </DetailCard>

        <DetailCard station={6} name="Sampling">
          <div className="font-mono text-[14px] font-medium text-ink-bright">
            {`T = ${result.tempStr} \u00A0 top-p = ${result.topPStr}`}
          </div>
          <div className={`mt-[2px] ${READOUT}`}>{result.nucleusNote}</div>
          <div className="mt-[12px] mb-[10px] flex flex-wrap items-center gap-x-[14px] gap-y-[8px]">
            <button
              type="button"
              onClick={handleDraw}
              className="h-[36px] cursor-pointer rounded-[2px] border border-gold px-[14px] font-mono text-label font-medium tracking-[.08em] text-gold"
            >
              DRAW TOKEN
            </button>
            <span className="font-mono text-[14px] font-medium text-gold" role="status">
              {`→ drawn: ${drawnTok}`}
            </span>
          </div>
          {/* Two lines tall from the start, so a draw never pushes the page down. */}
          <div className={`min-h-[3em] ${READOUT}`}>
            {`last draws · ${history.length > 0 ? history.join(' ') : 'none yet'}`}
          </div>
        </DetailCard>

        <DetailCard station={7} name="Output" terminus>
          <div className="flex flex-col gap-[12px] @2xl:flex-row @2xl:items-center @2xl:gap-[20px]">
            <div className="flex-1 border-l-2 border-gold pl-[14px] font-body text-base text-ink-bright">
              {`"${CONTINUATIONS[drawnTok] ?? ''}"`}
            </div>
            <div className="flex-none @2xl:text-right">
              <div className="font-mono text-[14px] font-medium text-gold">{drawnTok}</div>
              <div className={READOUT}>first token · 84 t/s</div>
            </div>
          </div>
        </DetailCard>
      </RouteDiagram>

      <Sounding
        plate="plate-iv-detail"
        teaser="How raw scores become odds, and what temperature does to them."
        example={{
          title: 'From scores to odds',
          body: (
            <>
              <p>
                Prediction ends with a raw score for every token. Divide each score by the
                temperature, raise e to that power, then divide by the total. What comes out is each
                token&apos;s share of 100%, rounded here.
              </p>
              <OddsTable />
              <p>
                A low temperature stretches the gaps between scores: at 0.2, “A” takes {share(0.2)}.
                A high one closes them: at 1.5, it takes only {share(1.5)}. Top-p then keeps the
                likeliest tokens until their shares reach the limit, and drops the rest.
              </p>
            </>
          ),
        }}
        tradeOff={{
          title: 'Variety, against repeatability',
          body: (
            <>
              <p>
                A low temperature suits work with one right answer, such as copying a date from a
                form. A higher one suits a first list of ideas. Even at zero, don&apos;t expect the
                same reply every time.
              </p>
              <p>
                Some newer models take these dials away. Claude Opus 5.6 can answer a request that
                sets temperature or top-p with an error, so you steer it with the prompt and the
                effort setting instead.
              </p>
            </>
          ),
        }}
        figures="The arithmetic is real, and runs again each time you move a dial. The words, scores, token IDs and speed are made up."
      />

      <PlateFooter left={<Reviewed plate="plate-iv-detail" />} right="ONE LAP OF MANY" />
    </PlateSheet>
  )
}
