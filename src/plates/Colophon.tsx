import { Fragment } from 'react'
import { PlateCaption, PlatePanel, PlateSheet } from '@/components/PlateSheet'
import { RouteLink } from '@/components/RouteLink'
import type { SectionId } from '@/plates/plates.config'

/**
 * Chart No. 00 — the Colophon (About). Hero-variant sheet: premise + chart
 * legend, beside or above the colophon card + edition index. Copy from the design
 * reference (the design handoff (kept in maintainer notes), `#about`), kept up
 * with the plates.
 */

const CHART_LEGEND: ReadonlyArray<{ symbol: string; gloss: string }> = [
  { symbol: '◦ STATION', gloss: 'A single concept, fixed at a coordinate.' },
  { symbol: '— ROUTE', gloss: 'The path a process follows, stage to stage.' },
  { symbol: '● TERMINUS', gloss: 'Where a route ends, such as the model’s reply.' },
  { symbol: 'DISTANCE', gloss: 'On Plate III, nearness means similarity.' },
  { symbol: 'SOUNDING', gloss: 'Opens for a worked example, the trade-off and sources.' },
]

const COLOPHON_ROWS: ReadonlyArray<{ label: string; lines: ReadonlyArray<string> }> = [
  { label: 'TYPEFACES', lines: ['Fraunces · Hanken', 'Spline Sans Mono'] },
  { label: 'PROJECTION', lines: ['Transformer'] },
  { label: 'VOLUMES', lines: ['I Foundations', 'II Agents', 'III Workflows'] },
  { label: 'SOUNDINGS', lines: ['Tokens'] },
  { label: 'EDITION', lines: ['First · MMXXVI'] },
  { label: 'CARTOGRAPHY', lines: ['The Atlas'] },
]

interface EditionRow {
  to: SectionId
  plateRef: string
  title: string
}

const EDITION_GROUPS: ReadonlyArray<{ caption: string; rows: ReadonlyArray<EditionRow> }> = [
  {
    caption: 'VOLUME I · FOUNDATIONS',
    rows: [
      { to: 'plate-i', plateRef: 'PL. I', title: 'The Boundaries of Memory' },
      { to: 'plate-ii', plateRef: 'PL. II', title: 'Standing Orders' },
      { to: 'plate-iii', plateRef: 'PL. III', title: 'Bearings from Afar' },
      { to: 'plate-iv', plateRef: 'PL. IV', title: 'The Inference Passage' },
    ],
  },
  {
    caption: 'VOLUME II · AGENTS',
    rows: [
      { to: 'plate-v', plateRef: 'PL. V', title: 'The Self-Directed Survey' },
      { to: 'plate-vi', plateRef: 'PL. VI', title: 'The Scouting Party' },
      { to: 'plate-vii', plateRef: 'PL. VII', title: 'The Circuit' },
    ],
  },
  {
    caption: 'VOLUME III · WORKFLOWS',
    rows: [
      { to: 'plate-viii', plateRef: 'PL. VIII', title: 'The Five Crossings' },
      { to: 'plate-ix', plateRef: 'PL. IX', title: 'The Harbor' },
      { to: 'plate-x', plateRef: 'PL. X', title: 'The Chandlery' },
      { to: 'plate-xi', plateRef: 'PL. XI', title: 'The Fleet' },
      { to: 'plate-xii', plateRef: 'PL. XII', title: 'The Ship’s Log' },
    ],
  },
  {
    caption: 'APPENDIX · REFERENCE',
    rows: [{ to: 'gazetteer', plateRef: 'APP.', title: 'Gazetteer of Terms' }],
  },
]

function EditionIndexRow({ row }: { row: EditionRow }) {
  return (
    <RouteLink
      to={row.to}
      className="flex items-baseline gap-[14px] border-t border-ink-nav/18 py-[9px]"
    >
      <span className="w-[62px] flex-none font-mono text-label font-medium text-gold">
        {row.plateRef}
      </span>{' '}
      <span className="font-display text-base text-ink-bright">{row.title}</span>
    </RouteLink>
  )
}

export function ColophonPlate() {
  return (
    <PlateSheet label="About" variant="hero">
      <div>
        <div className="mb-[14px] font-mono text-label font-medium tracking-[.14em] text-gold @2xl:tracking-[.24em]">
          CHART NO. 00 — THE COLOPHON
        </div>
        <h2 className="font-display text-[38px] leading-[1.05] font-semibold tracking-[-.015em] text-ink-display @2xl:text-[54px]">
          About the <span className="font-normal text-gold italic">Atlas</span>
        </h2>
      </div>

      <div className="grid gap-[36px] @3xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] @3xl:gap-[40px] @5xl:gap-[64px]">
        <div className="max-w-[640px]">
          <p className="mb-[28px] font-body text-[17px] leading-[1.6] text-ink-body">
            The Atlas treats a language model as territory — a place that can be surveyed, charted,
            and walked. Each concept becomes a plate; each process, a route. The aim is simple: to
            make the unseen machinery of an LLM legible to anyone willing to read a map. Three
            volumes chart the territory: the foundations of a single response, the agents built upon
            them, and the workflows that put both to work.
          </p>
          <PlateCaption className="mb-[10px]">THE PREMISE</PlateCaption>
          <p className="mb-[28px] font-body text-base leading-[1.6] text-ink-body">
            Most explanations of language models reach for mathematics or metaphor and stop. We
            borrow the conventions of the nautical chart instead — coordinates, soundings, bearings,
            legends — because they were built for exactly this problem: rendering a vast, invisible
            space in a form the eye can hold. A context window has boundaries. A retrieval has
            bearings. Inference has a passage. The map is not the model, but it is a faithful guide
            to it.
          </p>
          <PlateCaption>HOW TO READ THESE CHARTS</PlateCaption>
          <div className="flex flex-col gap-[10px]">
            {CHART_LEGEND.map((row) => (
              <div key={row.symbol} className="flex items-baseline gap-[14px]">
                <span className="w-[92px] flex-none font-mono text-[13px] font-medium whitespace-nowrap text-gold">
                  {row.symbol}
                </span>
                <span className="font-body text-note text-ink-soft">{row.gloss}</span>
              </div>
            ))}
          </div>
          <p className="mt-[18px] font-body text-note text-ink-body">
            Figures are made up to show a pattern, unless a plate&apos;s sounding says where they
            were published.
          </p>
        </div>

        <div className="flex flex-col gap-[28px]">
          <PlatePanel caption="COLOPHON">
            <div className="flex flex-col gap-[10px] font-mono text-label text-ink-soft">
              {COLOPHON_ROWS.map((row) => (
                <div key={row.label} className="flex justify-between gap-[12px]">
                  <span className="text-ink-muted">{row.label}</span>
                  <span className={`text-ink-bright ${row.lines.length > 1 ? 'text-right' : ''}`}>
                    {row.lines.map((line, index) => (
                      <Fragment key={line}>
                        {index > 0 && <br />}
                        {line}
                      </Fragment>
                    ))}
                  </span>
                </div>
              ))}
            </div>
          </PlatePanel>

          <div>
            <PlateCaption>IN THIS EDITION</PlateCaption>
            <div className="flex flex-col border-b border-ink-nav/18">
              {EDITION_GROUPS.map((group) => (
                <Fragment key={group.caption}>
                  <div className="mt-[12px] mb-[4px] font-mono text-label font-medium tracking-[.1em] text-ink-muted">
                    {group.caption}
                  </div>
                  {group.rows.map((row) => (
                    <EditionIndexRow key={row.to} row={row} />
                  ))}
                </Fragment>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap justify-between gap-x-[24px] gap-y-[4px] border-t border-gold/18 pt-[16px] font-mono text-label tracking-[.08em] text-ink-faint">
        <span>A FIELD GUIDE TO LANGUAGE MODELS</span>
        <span>© THE ATLAS · MMXXVI</span>
      </div>
    </PlateSheet>
  )
}
