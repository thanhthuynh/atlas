import { PlateSheet, PlateTitleRow, PlateLede, PlateFooter } from '@/components/PlateSheet'
import { RouteLink } from '@/components/RouteLink'
import { GAZETTEER_ENTRIES } from '@/plates/gazetteer.data'

/**
 * Appendix — Gazetteer of Terms. 17 alphabetized entries in one to three
 * columns, each cross-linked to its plate. Copy transcribed from the design
 * reference (the design handoff (kept in maintainer notes),
 * `#gazetteer`).
 */
export function GazetteerPlate() {
  return (
    <PlateSheet label="Gazetteer">
      <PlateTitleRow no="APPENDIX" title="Gazetteer of Terms" subject="REF · ALL PLATES" />
      <PlateLede>
        Every place named on these charts, listed in order, with the plate on which it is found.
      </PlateLede>
      <div className="grid gap-x-[44px] gap-y-[22px] @2xl:grid-cols-2 @5xl:grid-cols-3">
        {GAZETTEER_ENTRIES.map((entry) => (
          <RouteLink key={entry.term} to={entry.to} className="block">
            <div className="flex items-baseline justify-between border-b border-ink-nav/18 pb-[4px]">
              <span className="font-display text-[18px] font-medium text-ink-bright">
                {entry.term}
              </span>
              <span className="font-mono text-label text-gold">{entry.plateRef}</span>
            </div>
            <p className="mt-[6px] font-body text-note text-ink-nav">{entry.definition}</p>
          </RouteLink>
        ))}
      </div>
      <PlateFooter
        left="THE ATLAS · COMPLETE IN VII PLATES & APPENDIX"
        right={`${GAZETTEER_ENTRIES.length} ENTRIES`}
      />
    </PlateSheet>
  )
}
