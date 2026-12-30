import type { AnalyticsEvent } from './events'

type Props = Record<string, unknown>

/** The one part of PostHog the atlas uses. */
export interface AnalyticsClient {
  capture: (event: AnalyticsEvent, props?: Props, options?: { timestamp: Date }) => unknown
}

interface WaitingEvent {
  event: AnalyticsEvent
  props: Props | undefined
  at: Date
}

let client: AnalyticsClient | null = null
/** Events from before PostHog has loaded; null when nothing is going to load it. */
let waiting: WaitingEvent[] | null = null

export function track(event: AnalyticsEvent, props?: Props): void {
  if (client) client.capture(event, props)
  else waiting?.push({ event, props, at: new Date() })
}

/** `data-track="name" data-track-mode="high"` → `['name', { mode: 'high' }]` */
function readTrackData(el: HTMLElement): [AnalyticsEvent, Props] {
  const { track: name, ...rest } = el.dataset
  const props: Props = {}
  for (const [key, value] of Object.entries(rest)) {
    if (key.startsWith('track')) props[key.slice(5).toLowerCase()] = value
  }
  return [name as AnalyticsEvent, props]
}

function trackClick(e: MouseEvent): void {
  if (!(e.target instanceof Element)) return
  const el = e.target.closest<HTMLElement>('[data-track]')
  if (el) track(...readTrackData(el))
}

/**
 * Load PostHog in a chunk of its own, after the page has rendered, and send it
 * what happened meanwhile. Without a project token (local dev, the tests)
 * nothing loads and nothing is sent. A blocked download is dropped quietly.
 */
export async function startAnalytics(): Promise<void> {
  const token: unknown = import.meta.env.VITE_POSTHOG_PROJECT_TOKEN
  if (typeof token !== 'string' || token === '' || client || waiting) return
  waiting = []
  document.addEventListener('click', trackClick, { capture: true })
  try {
    const { loadPostHog } = await import('./loadPostHog')
    client = loadPostHog(token)
    for (const { event, props, at } of waiting) client.capture(event, props, { timestamp: at })
  } catch {
    document.removeEventListener('click', trackClick, { capture: true })
  }
  waiting = null
}
