import type { SectionId } from '@/plates/plates.config'

/**
 * The Atlas event taxonomy — hard ceiling ≤15 named events (currently 7).
 * `scene-reached` fires from the useTrackSceneReach hook; the cta-* events
 * fire declaratively via `data-track` attributes on routable elements
 * (one listener in track.ts reads them; no tracking calls in components).
 */
export type AnalyticsEvent =
  | 'scene-reached' // a section became active for the first time this session
  | 'cta-rail-jump' // station rail or header menu click
  | 'cta-nav' // header CHARTS/GLOSSARY/ABOUT click
  | 'cta-route-link' // in-chart cross-link (hero map, gazetteer, colophon index)
  | 'cta-decode-control' // Plate IV·Detail SAMPLING/GREEDY choice
  | 'cta-plate-control' // any other plate's pick-one control
  | 'cta-sounding' // a plate's "Read the sounding" panel opened or closed

export interface SceneReachedProps {
  scene: SectionId
}
