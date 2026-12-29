import { useRef } from 'react'
import { useAtlasNav } from '@/app/AtlasNav'
import { RouteLink } from '@/components/RouteLink'
import { StationList } from '@/components/StationList'
import { getSectionById, type NavKey, type SectionId } from '@/plates/plates.config'

const NAV_ITEMS: ReadonlyArray<{ key: NavKey; label: string; to: SectionId }> = [
  { key: 'charts', label: 'CHARTS', to: 'home' },
  { key: 'glossary', label: 'GLOSSARY', to: 'gazetteer' },
  { key: 'about', label: 'ABOUT', to: 'about' },
]

/**
 * Sticky site header: brand mark, the CHARTS · GLOSSARY · ABOUT nav (hidden on
 * phones), and, wherever the station rail is hidden, a menu that lists the same
 * stations. The active nav item follows the scroll-spy section's navKey.
 *
 * The menu is a native popover, so Escape, tapping away and returning focus to
 * the button all come from the browser. A browser without popovers would leave
 * it open over the page for good, so there both it and its button stay hidden.
 */
export function AtlasHeader() {
  const { active } = useAtlasNav()
  const activeKey = getSectionById(active).navKey
  const menuRef = useRef<HTMLElement>(null)

  return (
    <header className="sticky top-0 z-[80] flex h-[60px] items-center justify-between rounded-b-[4px] border border-gold/28 bg-sheet/94 px-[16px] backdrop-blur-[6px] sm:px-[28px]">
      <RouteLink to="home" className="flex items-center gap-[12px]">
        <span
          aria-hidden="true"
          className="flex h-[24px] w-[24px] items-center justify-center rounded-full border-[1.5px] border-gold"
        >
          <span className="h-[8px] w-[8px] rotate-45 bg-gold" />
        </span>
        <span className="font-display text-[20px] font-medium text-ink-bright">The Atlas</span>
      </RouteLink>
      <div className="flex items-center gap-[28px]">
        <nav
          aria-label="Primary"
          className="hidden gap-[30px] font-mono text-label font-medium tracking-[.18em] sm:flex"
        >
          {NAV_ITEMS.map(({ key, label, to }) => (
            <RouteLink
              key={key}
              to={to}
              aria-current={activeKey === key ? 'true' : undefined}
              className={activeKey === key ? 'text-gold' : 'text-ink-nav'}
              data-umami-event="cta-nav"
              data-umami-event-target={key}
            >
              {label}
            </RouteLink>
          ))}
        </nav>
        <button
          type="button"
          popoverTarget="station-menu"
          className="flex h-[40px] cursor-pointer items-center gap-[10px] rounded-[2px] border border-gold/45 px-[14px] font-mono text-label font-medium tracking-[.14em] text-gold not-supports-[selector(:popover-open)]:hidden rail:hidden"
        >
          <span aria-hidden="true" className="flex w-[14px] flex-col gap-[4px]">
            <span className="border-t-[1.5px] border-gold" />
            <span className="border-t-[1.5px] border-gold" />
            <span className="border-t-[1.5px] border-gold" />
          </span>
          MENU
        </button>
      </div>
      <nav
        ref={menuRef}
        id="station-menu"
        popover="auto"
        aria-label="Station menu"
        className="fixed top-[66px] right-[8px] left-auto max-h-[calc(100dvh-78px)] w-[232px] overflow-y-auto rounded-[4px] border border-gold/45 bg-card px-[20px] py-[12px] shadow-[0_12px_40px_rgba(0,0,0,.5)] not-supports-[selector(:popover-open)]:hidden sm:right-[24px]"
      >
        <StationList
          rowClassName="min-h-[40px]"
          onNavigate={() => menuRef.current?.hidePopover?.()}
        />
      </nav>
    </header>
  )
}
