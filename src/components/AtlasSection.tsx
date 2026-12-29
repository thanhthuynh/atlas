import type { ReactNode } from 'react'
import type { SectionId } from '@/plates/plates.config'

/**
 * Section wrapper for one Atlas station: hash-anchor id, a scroll margin that
 * clears the sticky 60px header, and a unique aria-label so every landmark
 * passes the axe landmark-unique rule (per-scene unique landmark labels are a
 * repo invariant). Focusable from script only, so navigation can hand keyboard
 * and screen-reader users to the station they picked.
 */
interface AtlasSectionProps {
  id: SectionId
  title: string
  children: ReactNode
}

export function AtlasSection({ id, title, children }: AtlasSectionProps) {
  return (
    <section
      id={id}
      aria-label={title}
      tabIndex={-1}
      className="scroll-mt-[72px] outline-none sm:scroll-mt-[86px]"
    >
      {children}
    </section>
  )
}
