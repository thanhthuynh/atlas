import { StationList } from '@/components/StationList'

/**
 * Left station rail, in the page flow beside the sheets from the `rail`
 * breakpoint (1100px) up. It sticks under the header, centered on the screen,
 * and scrolls on its own if the window is too short for the list.
 */
export function StationRail() {
  return (
    <nav
      aria-label="Stations"
      className="sticky top-[60px] hidden h-[calc(100dvh-60px)] w-[150px] flex-none overflow-y-auto rail:block"
    >
      <div className="flex min-h-full flex-col justify-center py-[16px]">
        <StationList rowClassName="py-[5px]" />
      </div>
    </nav>
  )
}
