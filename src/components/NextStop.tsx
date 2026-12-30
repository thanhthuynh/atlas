import { useCourse } from '@/app/AtlasCourse'
import { RouteLink } from '@/components/RouteLink'
import { getSectionById, type SectionId } from '@/plates/plates.config'

/**
 * The way on, under each plate of the route a reader has picked on the home
 * chart. Other plates, and readers without a route, see nothing.
 */
export function NextStop({ id }: { id: SectionId }) {
  const { course } = useCourse()
  const stops: ReadonlyArray<SectionId> = course?.stops ?? []
  const place = stops.indexOf(id)
  if (!course || place < 0) return null

  const next = stops[place + 1]
  return (
    <div className="mt-[8px] flex flex-wrap items-center justify-between gap-x-[24px] gap-y-[6px] rounded-[3px] border border-gold/45 bg-sheet px-[18px] py-[10px]">
      <span className="font-mono text-label font-medium tracking-[.1em] text-ink-muted">
        {course.label} · STOP {place + 1} OF {stops.length}
      </span>
      <RouteLink
        to={next ?? 'home'}
        className="py-[4px] font-body text-base font-semibold text-gold underline decoration-gold/45 underline-offset-4"
      >
        {next
          ? `Next stop: ${getSectionById(next).title.replace(' — ', ', ')}`
          : 'Last stop. Back to the chart'}
      </RouteLink>
    </div>
  )
}
