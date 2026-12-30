import { Fragment } from 'react'
import { useCourse } from '@/app/AtlasCourse'
import { useAtlasNav } from '@/app/AtlasNav'
import { RouteLink } from '@/components/RouteLink'
import { RAIL_GROUP_CAPTIONS, SECTIONS, type SectionId } from '@/plates/plates.config'

/**
 * Every station in scroll order, grouped under its volume caption; the active
 * one gets a filled gold marker and gold label, and stops on the route a reader
 * has picked get a gold ring. Shared by the station rail and the header menu.
 */
interface StationListProps {
  /** Row padding: the rail packs tight, the menu needs touch-sized targets. */
  rowClassName: string
  onNavigate?: () => void
}

export function StationList({ rowClassName, onNavigate }: StationListProps) {
  const { active } = useAtlasNav()
  const stops: ReadonlyArray<SectionId> = useCourse().course?.stops ?? []

  return (
    <>
      {SECTIONS.map((section, index) => {
        const prevGroup = index > 0 ? (SECTIONS[index - 1]?.railGroup ?? null) : null
        const caption =
          section.railGroup !== null && section.railGroup !== prevGroup
            ? RAIL_GROUP_CAPTIONS[section.railGroup]
            : null
        const on = active === section.id
        return (
          <Fragment key={section.id}>
            {caption !== null && (
              <div className="mt-[14px] mb-[4px] font-mono text-label font-medium tracking-[.18em] text-ink-muted">
                {caption}
              </div>
            )}
            <RouteLink
              to={section.id}
              onClick={onNavigate}
              aria-current={on ? 'true' : undefined}
              className={`flex items-center gap-[10px] px-[2px] ${rowClassName}`}
              data-umami-event="cta-rail-jump"
              data-umami-event-scene={section.id}
            >
              <span
                aria-hidden="true"
                className={`h-[7px] w-[7px] shrink-0 rounded-full border-[1.5px] ${
                  on || stops.includes(section.id) ? 'border-gold' : 'border-ink-dim'
                } ${on ? 'bg-gold' : ''}`}
              />
              <span
                className={`font-mono text-label font-medium tracking-[.08em] whitespace-nowrap ${
                  on ? 'text-gold' : 'text-ink-faint'
                }`}
              >
                {section.railLabel}
              </span>
            </RouteLink>
          </Fragment>
        )
      })}
    </>
  )
}
