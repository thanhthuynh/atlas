import { useRef, useState } from 'react'
import {
  PlateSheet,
  PlateTitleRow,
  PlateLede,
  PlateCaption,
  PlateFooter,
} from '@/components/PlateSheet'
import { ChipGroup, ControlStrip, SearchField } from '@/components/controls'
import { RouteLink } from '@/components/RouteLink'
import { Reviewed } from '@/components/Sounding'
import { GAZETTEER, type GazetteerEntry, type GazetteerGroup } from '@/plates/gazetteer.data'
import { getSectionById } from '@/plates/plates.config'
import { GLOSSARY_SOURCES } from '@/plates/sources.data'

type Show = 'all' | GazetteerGroup['id']

const SHOW_OPTIONS: ReadonlyArray<{ value: Show; label: string }> = [
  { value: 'all', label: 'ALL' },
  ...GAZETTEER.map(({ id, label }) => ({ value: id, label })),
]

const TERM_COUNT = GAZETTEER.reduce((sum, { entries }) => sum + entries.length, 0)

const toWords = (text: string) => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []

/** Drop a common ending, so “hooks” finds Hook and “cache” finds Prompt caching. */
const toStem = (word: string) => word.replace(/^(.{3,}?)(?:ing|es|e|s)$/, '$1')

/** Every word typed must begin a word of the entry, so “rag” does not find “storage”. */
function matches({ term, definition }: GazetteerEntry, query: string): boolean {
  const words = toWords(`${term} ${definition}`)
  return toWords(query).every((typed) => words.some((word) => word.startsWith(toStem(typed))))
}

function Entry({ entry }: { entry: GazetteerEntry }) {
  const onPlate = 'plate' in entry
  const text = (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-x-[12px] border-b border-ink-nav/18 pb-[4px]">
        <span className="font-display text-[18px] font-medium text-ink-bright">{entry.term}</span>
        {onPlate ? (
          <span className="font-mono text-label text-gold">
            {`PL. ${getSectionById(entry.plate).railLabel.split(' · ')[0]}`}
          </span>
        ) : (
          <span className="font-mono text-label text-blue">
            {GLOSSARY_SOURCES[entry.source].from.toUpperCase()}
          </span>
        )}
      </div>
      <p className="mt-[6px] font-body text-note text-pretty text-ink-nav">{entry.definition}</p>
    </>
  )
  return onPlate ? (
    <RouteLink to={entry.plate} className="block">
      {text}
    </RouteLink>
  ) : (
    <a href={GLOSSARY_SOURCES[entry.source].url} data-source={entry.source} className="block">
      {text}
    </a>
  )
}

/** Appendix — Gazetteer of Terms: what each word on the charts means, and where to go for more. */
export function GazetteerPlate() {
  const [query, setQuery] = useState('')
  const [show, setShow] = useState<Show>('all')
  const count = useRef<HTMLParagraphElement>(null)

  const matching = GAZETTEER.map((group) => ({
    ...group,
    entries: group.entries.filter((entry) => matches(entry, query)),
  })).filter(({ entries }) => entries.length > 0)
  const shown = matching.filter(({ id }) => show === 'all' || id === show)
  const shownCount = shown.reduce((sum, { entries }) => sum + entries.length, 0)

  const inOtherGroups = shownCount === 0 && matching.length > 0

  /** The button goes as the terms come back, so the focus moves to the count. */
  const recover = () => {
    if (inOtherGroups) setShow('all')
    else setQuery('')
    count.current?.focus()
  }

  return (
    <PlateSheet label="Gazetteer">
      <PlateTitleRow no="APPENDIX" title="Gazetteer of Terms" subject="REF · ALL PLATES" />
      <PlateLede>
        The words on these charts, and some you will meet just past their edges. Each one links to
        the plate that shows it, or to a page that explains it.
      </PlateLede>

      <ControlStrip>
        <SearchField
          label="SEARCH"
          value={query}
          placeholder="A word, such as MCP"
          onChange={setQuery}
        >
          <p
            ref={count}
            role="status"
            tabIndex={-1}
            className="min-w-[68px] text-right font-mono text-label tracking-[.1em] text-ink-soft @2xl:text-left"
          >
            {shownCount === TERM_COUNT ? (
              `${TERM_COUNT} TERMS`
            ) : (
              <>
                {`${shownCount} OF ${TERM_COUNT}`}
                <span className="sr-only"> TERMS</span>
              </>
            )}
          </p>
        </SearchField>
        <ChipGroup
          label="SHOW"
          options={SHOW_OPTIONS}
          value={show}
          onChange={setShow}
          event="cta-plate-control"
        />
      </ControlStrip>

      {/* At least half a screen, so that a short list doesn't bring the next section up
          under the reader and move the atlas on while they type. */}
      <div className="flex min-h-[50svh] flex-col gap-[30px] @2xl:gap-[36px]">
        {shown.map((group) => (
          <div
            key={group.id}
            className="grid gap-y-[18px] border-t border-gold/30 pt-[22px] @5xl:grid-cols-[170px_minmax(0,1fr)] @5xl:gap-x-[40px]"
          >
            <div>
              <PlateCaption className="mb-[4px]">{group.label}</PlateCaption>
              <p className="font-body text-note text-ink-soft">{group.gloss}</p>
            </div>
            <ul className="grid gap-x-[40px] gap-y-[22px] @2xl:grid-cols-2">
              {group.entries.map((entry) => (
                <li key={entry.term}>
                  <Entry entry={entry} />
                </li>
              ))}
            </ul>
          </div>
        ))}
        {shownCount === 0 && (
          <div className="flex flex-col items-center gap-[14px] pt-[30px] text-center">
            <p className="font-body text-base wrap-anywhere text-ink-body">
              {inOtherGroups
                ? `Nothing under ${show.toUpperCase()} matches “${query}”, but other terms do.`
                : `No term matches “${query}”.`}
            </p>
            <button
              type="button"
              onClick={recover}
              className="h-[40px] cursor-pointer rounded-[2px] border border-gold px-[18px] font-body text-base text-gold hover:bg-gold/10"
            >
              {inOtherGroups ? 'Search all the terms' : 'Clear the search'}
            </button>
          </div>
        )}
      </div>

      <PlateFooter
        left={<Reviewed plate="gazetteer" />}
        right="COMPLETE IN VII PLATES & APPENDIX"
      />
    </PlateSheet>
  )
}
