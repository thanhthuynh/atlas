import { PlateSheet, PlateTitleRow, PlateLede, PlateFooter } from '@/components/PlateSheet'
import { RouteDiagram } from '@/components/RouteDiagram'
import type { Route } from '@/components/plotRoutes'

/**
 * Plate VI — The Scouting Party (Subagents).
 *
 * A lead-agent card sends dashed gold dispatch routes out to three isolated
 * subagent cards, whose solid blue returns come back with condensed findings.
 * On a narrow sheet the scouts stack: orders run down the left margin and
 * findings come back up the right.
 */

const CARD = 'rounded-[3px] border border-gold/22 bg-card px-[18px] py-[16px]'

// illustrative — design-reference values, not measured
const SUBAGENTS = [
  {
    key: 'A',
    title: 'Survey · sources',
    gloss: 'reads the document store',
    fillWidth: 'w-[55%]',
    tokens: '180 tok',
  },
  {
    key: 'B',
    title: 'Survey · the web',
    gloss: 'searches & reads pages',
    fillWidth: 'w-[72%]',
    tokens: '240 tok',
  },
  {
    key: 'C',
    title: 'Survey · the code',
    gloss: 'runs & inspects code',
    fillWidth: 'w-[38%]',
    tokens: '120 tok',
  },
] as const

const DISPATCHES: ReadonlyArray<Route> = SUBAGENTS.flatMap(({ key }): Route[] => [
  { from: 'lead', to: key },
  { from: key, to: 'lead', kind: 'return' },
])

function LeadAgentCard() {
  return (
    <div data-station="lead" className={`${CARD} @3xl:row-span-3`}>
      <div className="mb-[8px] font-mono text-label font-medium tracking-[.14em] text-gold">
        LEAD AGENT
      </div>
      <h3 className="mb-[6px] font-display text-[20px] font-medium text-ink-bright">
        The flagship
      </h3>
      <p className="font-body text-note text-ink-soft">
        Decomposes the task, dispatches scouts, then draws their findings together into one answer.
      </p>
      <div className="mt-[12px] flex flex-wrap gap-x-[8px] font-mono text-label font-medium tracking-[.06em] text-gold">
        <span>DECOMPOSE</span>
        <span className="text-ink-muted">·</span>
        <span>SYNTHESIZE</span>
      </div>
    </div>
  )
}

interface SubagentCardProps {
  subagent: (typeof SUBAGENTS)[number]
}

function SubagentCard({ subagent }: SubagentCardProps) {
  const { key, title, gloss, fillWidth, tokens } = subagent
  return (
    <div data-station={key} className={`${CARD} mx-[26px] @3xl:col-start-3 @3xl:mx-0`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-[12px] font-mono text-label">
        <span className="font-medium tracking-[.1em] text-gold">SUBAGENT · {key}</span>
        <span className="text-ink-muted">isolated context</span>
      </div>
      <h3 className="mt-[4px] font-display text-[18px] font-medium text-ink-bright">{title}</h3>
      <p className="font-body text-note text-ink-soft">{gloss}</p>
      <div className="mt-[8px] flex items-center gap-[10px] font-mono text-label">
        <span className="text-ink-muted">RETURNS</span>
        <span className="h-[6px] flex-1 overflow-hidden rounded-[1px] bg-gold/12">
          <span className={`block h-full bg-blue ${fillWidth}`} />
        </span>
        <span className="font-medium text-blue">{tokens}</span>
      </div>
    </div>
  )
}

export function PlateVI() {
  return (
    <PlateSheet label="Plate VI — Subagents">
      <PlateTitleRow no="PLATE VI" title="The Scouting Party" subject="SUBJECT · SUBAGENTS" />
      <PlateLede>
        No single party can chart everything. A lead agent dispatches subagents — each surveys its
        own territory in isolation, then returns with findings to be drawn together.
      </PlateLede>
      <RouteDiagram
        routes={DISPATCHES}
        className="flex flex-col gap-[16px] @3xl:grid @3xl:grid-cols-[minmax(0,1fr)_minmax(0,.9fr)_minmax(0,1.5fr)] @3xl:items-center @3xl:gap-x-0"
      >
        <LeadAgentCard />
        {/* Stacked, these two sit by the margins their routes run in; side by
            side, just outside the fan where the outer routes arrive. */}
        <div className="flex justify-between px-[26px] font-mono text-label font-medium tracking-[.06em] @3xl:row-span-3 @3xl:flex-col @3xl:items-end @3xl:self-stretch @3xl:px-[16px] @3xl:py-[18px]">
          <span className="text-gold">dispatch ▸</span>
          <span className="text-blue">◂ findings</span>
        </div>
        {SUBAGENTS.map((subagent) => (
          <SubagentCard key={subagent.key} subagent={subagent} />
        ))}
      </RouteDiagram>
      <p className="mx-auto max-w-[68ch] font-body text-note text-ink-muted @2xl:text-center">
        Each scout works in isolation and in parallel, returning only a condensed finding — so the
        lead&apos;s own chart stays clear.
      </p>
      <PlateFooter left="SURVEYED MMXXVI · THE ATLAS" right="PARALLEL · ISOLATED" />
    </PlateSheet>
  )
}
