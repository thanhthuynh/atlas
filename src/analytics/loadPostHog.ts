import posthog from 'posthog-js/dist/module.slim.no-external'
import { AnalyticsExtensions, FeatureFlagsExtensions } from 'posthog-js/dist/extension-bundles'
import 'posthog-js/dist/web-vitals'
import type { AnalyticsClient } from './track'

/**
 * PostHog's slim build with the two parts the atlas uses: page and click
 * analytics, and the feature flags that experiments run on. The `no-external`
 * build never downloads more code from PostHog, so web vitals ship with it.
 */
export function loadPostHog(token: string): AnalyticsClient {
  posthog.init(token, {
    api_host: 'https://us.i.posthog.com',
    ui_host: 'https://us.posthog.com',
    defaults: '2026-08-30',
    // No cookies and nothing kept in the browser. PostHog discards these events
    // unless "Cookieless tracking" is on in the project's web analytics settings.
    cookieless_mode: 'always',
    person_profiles: 'never',
    // Only web-vitals.js is bundled, not the larger build that names elements.
    capture_performance: { web_vitals: true, web_vitals_attribution: false },
    extensionClasses: { ...AnalyticsExtensions, ...FeatureFlagsExtensions },
  })
  return posthog
}
