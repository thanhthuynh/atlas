import { Fragment, useCallback, useEffect, useMemo, useState, type ComponentType } from 'react'
import { useTrackSceneReach } from '@/analytics/useTrackSceneReach'
import { CourseProvider } from '@/app/AtlasCourse'
import { AtlasNavProvider, type AtlasNav } from '@/app/AtlasNav'
import { scrollToScene } from '@/app/scrollToScene'
import { useAtlasEntrance } from '@/motion/useAtlasEntrance'
import { useHashSync, parseSectionHash, SECTION_JUMP_EVENT } from '@/app/useHashSync'
import { useKeyboardNav } from '@/app/useKeyboardNav'
import { useScrollSpy } from '@/app/useScrollSpy'
import { AtlasHeader } from '@/components/AtlasHeader'
import { AtlasSection } from '@/components/AtlasSection'
import { NextStop } from '@/components/NextStop'
import { StationRail } from '@/components/StationRail'
import { VolumeDivider } from '@/components/VolumeDivider'
import {
  SECTIONS,
  SECTION_IDS,
  VOLUME_DIVIDERS,
  isSectionId,
  type SectionId,
} from '@/plates/plates.config'
import { HomePlate } from '@/plates/HomePlate'
import { PlateI } from '@/plates/PlateI'
import { PlateII } from '@/plates/PlateII'
import { PlateIII } from '@/plates/PlateIII'
import { PlateIV } from '@/plates/PlateIV'
import { PlateIVDetail } from '@/plates/PlateIVDetail'
import { PlateV } from '@/plates/PlateV'
import { PlateVI } from '@/plates/PlateVI'
import { PlateVII } from '@/plates/PlateVII'
import { PlateVIII } from '@/plates/PlateVIII'
import { PlateIX } from '@/plates/PlateIX'
import { PlateX } from '@/plates/PlateX'
import { PlateXI } from '@/plates/PlateXI'
import { PlateXII } from '@/plates/PlateXII'
import { GazetteerPlate } from '@/plates/Gazetteer'
import { ColophonPlate } from '@/plates/Colophon'

const SECTION_COMPONENTS: Record<SectionId, ComponentType> = {
  home: HomePlate,
  'plate-i': PlateI,
  'plate-ii': PlateII,
  'plate-iii': PlateIII,
  'plate-iv': PlateIV,
  'plate-iv-detail': PlateIVDetail,
  'plate-v': PlateV,
  'plate-vi': PlateVI,
  'plate-vii': PlateVII,
  'plate-viii': PlateVIII,
  'plate-ix': PlateIX,
  'plate-x': PlateX,
  'plate-xi': PlateXI,
  'plate-xii': PlateXII,
  gazetteer: GazetteerPlate,
  about: ColophonPlate,
}

function readInitialSection(): SectionId {
  if (typeof window === 'undefined') return 'home'
  const raw = parseSectionHash(window.location.hash)
  return isSectionId(raw) ? raw : 'home'
}

/**
 * The Atlas — one continuously scrollable page. Sheets fill the column beside
 * the station rail (≥1100px) or the whole width under the header menu, and
 * restack to suit. Header, rail and menu track the scroll-spy-active section,
 * mirrored to the URL as `#/{id}`.
 */
export function Site() {
  const [activeId, setActiveId] = useState<SectionId>(readInitialSection)
  useHashSync(activeId)
  useTrackSceneReach(activeId)
  useAtlasEntrance()

  const go = useCallback((id: SectionId) => {
    setActiveId(id)
    scrollToScene(id, { smooth: true })
  }, [])

  // Honor an incoming deep-link once, after first paint has laid the page out.
  // Sheets are as tall as their text, so land again when the web fonts are in,
  // unless the reader has already taken over.
  useEffect(() => {
    const initial = readInitialSection()
    if (initial === 'home') return undefined
    const reader = new AbortController()
    for (const sign of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
      window.addEventListener(sign, () => reader.abort(), { passive: true, signal: reader.signal })
    }
    const land = () => {
      if (!reader.signal.aborted) scrollToScene(initial)
    }
    const timer = window.setTimeout(() => {
      land()
      void document.fonts?.ready.then(land)
    }, 150)
    return () => {
      window.clearTimeout(timer)
      reader.abort()
    }
  }, [])

  // External hash changes (URL edits, back/forward) re-enter through go().
  useEffect(() => {
    function handle(e: globalThis.Event) {
      const id = (e as globalThis.CustomEvent<{ id: string }>).detail.id
      if (isSectionId(id)) go(id)
    }
    window.addEventListener(SECTION_JUMP_EVENT, handle as globalThis.EventListener)
    return () => window.removeEventListener(SECTION_JUMP_EVENT, handle as globalThis.EventListener)
  }, [go])

  const idx = SECTION_IDS.indexOf(activeId)
  useKeyboardNav({
    onPrev: () => {
      const prev = SECTION_IDS[idx - 1]
      if (idx > 0 && prev) go(prev)
    },
    onNext: () => {
      const next = SECTION_IDS[idx + 1]
      if (idx < SECTION_IDS.length - 1 && next) go(next)
    },
  })

  const handleActiveChange = useCallback((id: string) => {
    if (isSectionId(id)) setActiveId(id)
  }, [])
  useScrollSpy({ ids: SECTION_IDS, onActiveChange: handleActiveChange })

  const nav = useMemo<AtlasNav>(() => ({ active: activeId, go }), [activeId, go])

  return (
    <AtlasNavProvider value={nav}>
      <CourseProvider>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <div className="mx-auto max-w-[1504px] px-[8px] pb-[64px] sm:px-[24px] sm:pb-[140px]">
          <AtlasHeader />
          <div className="flex items-start gap-[28px]">
            <StationRail />
            <main
              id="main"
              tabIndex={-1}
              aria-label="The Atlas — chart plates"
              className="flex min-w-0 flex-1 scroll-mt-[60px] flex-col gap-[20px] pt-[12px] outline-none sm:gap-[36px] sm:pt-[28px]"
            >
              {SECTIONS.map(({ id, title }) => {
                const divider = VOLUME_DIVIDERS.find((d) => d.before === id)
                const Plate = SECTION_COMPONENTS[id]
                return (
                  <Fragment key={id}>
                    {divider && <VolumeDivider label={divider.label} />}
                    <AtlasSection id={id} title={title}>
                      <Plate />
                      <NextStop id={id} />
                    </AtlasSection>
                  </Fragment>
                )
              })}
            </main>
          </div>
        </div>
      </CourseProvider>
    </AtlasNavProvider>
  )
}
