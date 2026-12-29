import { Fragment, useState } from 'react'
import type { ChangeEvent, ReactNode } from 'react'
import { PlateSheet, PlateTitleRow, PlateLede, PlateFooter } from '@/components/PlateSheet'
import { RouteDiagram } from '@/components/RouteDiagram'
import type { Route } from '@/components/plotRoutes'
import { computeNextToken, drawToken } from '@/plates/nextToken'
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
  '"A"': 'A token is the smallest unit of text a model reads — about four characters of English.',
  '"The"': 'The token is the basic unit of text a model reads — often a word, or part of one.',
  '"In"': 'In a language model, a token is a small chunk of text — a word, or a piece of one.',
  '"Each"': 'Each token is a small chunk of text — a whole word, or part of a longer one.',
  '"Tokens"': 'Tokens are the small chunks of text a model reads — words, or pieces of words.',
  '"Think"': 'Think of a token as a small chunk of text — a whole word, or part of one.',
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

const DIAL_LABEL = 'flex-none font-mono text-label font-medium tracking-[.1em] text-ink-muted'
const READOUT = 'font-mono text-label text-ink-muted'

interface DecodeChipProps {
  mode: Decoding
  current: Decoding
  onSelect: (mode: Decoding) => void
}

function DecodeChip({ mode, current, onSelect }: DecodeChipProps) {
  const selected = mode === current
  return (
    <button
      type="button"
      aria-pressed={selected}
      data-umami-event="cta-decode-control"
      data-umami-event-mode={mode}
      onClick={() => onSelect(mode)}
      className={`h-[36px] flex-1 cursor-pointer rounded-[2px] border px-[13px] font-mono text-label font-medium tracking-[.08em] ${
        selected
          ? 'border-gold bg-gold text-sheet'
          : 'border-ink-nav/35 bg-transparent text-ink-muted'
      }`}
    >
      {mode.toUpperCase()}
    </button>
  )
}

interface DialProps {
  label: string
  /** Accessible name for the slider. */
  name: string
  value: number
  display: string
  min: number
  max: number
  onChange: (event: ChangeEvent<HTMLInputElement>) => void
}

function Dial({ label, name, value, display, min, max, onChange }: DialProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-[12px]">
      <span className={DIAL_LABEL}>{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={0.05}
        value={value}
        onChange={onChange}
        aria-label={name}
        className="order-last h-[28px] w-full accent-gold @2xl:order-none @2xl:w-[130px]"
      />
      <span className="w-[32px] text-right font-mono text-label font-medium text-gold">
        {display}
      </span>
    </div>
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

  const handleTemperature = (event: ChangeEvent<HTMLInputElement>) => {
    const next = Number(event.target.value)
    if (!Number.isFinite(next)) return
    setTemperature(next)
    setHistory([])
  }
  const handleTopP = (event: ChangeEvent<HTMLInputElement>) => {
    const next = Number(event.target.value)
    if (!Number.isFinite(next)) return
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
        One prompt — <span className="text-ink-bright italic">“What is a token?”</span> — charted
        across all seven stations at once. Tune <span className="text-ink-bright">temperature</span>
        , <span className="text-ink-bright">top-p</span>, and{' '}
        <span className="text-ink-bright">decoding</span> to watch stations 05–07 respond.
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
          <div className={`mb-[12px] ${READOUT}`}>tokens weigh each other</div>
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

        <div
          className="flex flex-col gap-[10px] rounded-[3px] border border-gold/45 bg-sheet px-[16px] py-[14px] @2xl:flex-row @2xl:flex-wrap @2xl:items-center @2xl:justify-center @2xl:gap-x-[26px]"
          style={{ gridArea: 'dials' }}
        >
          <Dial
            label="TEMPERATURE"
            name="Temperature"
            value={temperature}
            display={result.tempStr}
            min={0}
            max={1.5}
            onChange={handleTemperature}
          />
          <Dial
            label="TOP-P"
            name="Top-p"
            value={topP}
            display={result.topPStr}
            min={0.1}
            max={1}
            onChange={handleTopP}
          />
          <div className="flex flex-wrap items-center gap-[8px]">
            <span className={`${DIAL_LABEL} w-full @2xl:w-auto @2xl:pr-[4px]`}>DECODE</span>
            <DecodeChip mode="Sampling" current={decoding} onSelect={handleDecoding} />
            <DecodeChip mode="Greedy" current={decoding} onSelect={handleDecoding} />
          </div>
        </div>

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

      <PlateFooter left="WORKED EXAMPLE · THE ATLAS" right="REPEATS ONCE PER TOKEN GENERATED" />
    </PlateSheet>
  )
}
