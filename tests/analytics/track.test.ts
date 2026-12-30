import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const capture = vi.fn()
const loadPostHog = vi.fn((_token: string) => ({ capture }))
vi.mock('@/analytics/loadPostHog', () => ({ loadPostHog }))

/** A fresh module each time: it remembers whether PostHog has loaded. */
async function freshModule() {
  vi.resetModules()
  return import('@/analytics/track')
}

describe('track', () => {
  // Listeners outlive a test, so each test takes back the ones it added.
  const added: Array<Parameters<typeof document.addEventListener>> = []

  beforeEach(() => {
    capture.mockClear()
    loadPostHog.mockClear()
    loadPostHog.mockImplementation(() => ({ capture }))
    const add = document.addEventListener.bind(document)
    vi.spyOn(document, 'addEventListener').mockImplementation(
      (...args: Parameters<typeof document.addEventListener>) => {
        added.push(args)
        add(...args)
      },
    )
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllEnvs()
    for (const args of added.splice(0)) document.removeEventListener(...args)
    document.body.innerHTML = ''
  })

  it('loads and sends nothing without a project token', async () => {
    vi.stubEnv('VITE_POSTHOG_PROJECT_TOKEN', '')
    const { startAnalytics, track } = await freshModule()
    track('cta-rail-jump')
    await startAnalytics()
    track('cta-rail-jump')
    expect(loadPostHog).not.toHaveBeenCalled()
    expect(capture).not.toHaveBeenCalled()
  })

  it('holds events until PostHog has loaded, then sends them with their own time', async () => {
    vi.stubEnv('VITE_POSTHOG_PROJECT_TOKEN', 'phc_test')
    const { startAnalytics, track } = await freshModule()
    const started = startAnalytics()
    track('scene-reached', { scene: 'home' })
    expect(capture).not.toHaveBeenCalled()
    await started
    expect(loadPostHog).toHaveBeenCalledWith('phc_test')
    expect(capture).toHaveBeenCalledExactlyOnceWith(
      'scene-reached',
      { scene: 'home' },
      { timestamp: expect.any(Date) },
    )
    track('scene-reached', { scene: 'plate-i' })
    expect(capture).toHaveBeenLastCalledWith('scene-reached', { scene: 'plate-i' })
  })

  it('reads a click from the nearest data-track, whatever inside it was hit', async () => {
    vi.stubEnv('VITE_POSTHOG_PROJECT_TOKEN', 'phc_test')
    const { startAnalytics } = await freshModule()
    await startAnalytics()
    document.body.innerHTML =
      '<a data-route="about" data-track="cta-nav" data-track-target="about"><b>About</b></a><i>x</i>'
    document.querySelector('b')?.click()
    document.querySelector('i')?.click()
    expect(capture).toHaveBeenCalledExactlyOnceWith('cta-nav', { target: 'about' })
  })

  it('gives up quietly when PostHog cannot load', async () => {
    vi.stubEnv('VITE_POSTHOG_PROJECT_TOKEN', 'phc_test')
    loadPostHog.mockImplementation(() => {
      throw new Error('blocked')
    })
    const { startAnalytics, track } = await freshModule()
    await expect(startAnalytics()).resolves.toBeUndefined()
    expect(() => track('cta-nav')).not.toThrow()
    expect(capture).not.toHaveBeenCalled()
  })
})
