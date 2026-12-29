import { expect, type Page } from '@playwright/test'

/**
 * Plates VIII and IX swap one drawing for another in the same space. A check
 * that looks at the page once sees only the first, so this shows each in turn,
 * and holds them to one height: picking must never move the page.
 */
export async function eachDrawing(page: Page, check: (scope: string) => Promise<void>) {
  const heights = new Map<string, Set<number>>()
  const look = async (scope: string) => {
    const height = await page
      .locator(scope)
      .evaluate((plate) => Math.round(plate.getBoundingClientRect().height))
    heights.set(scope, (heights.get(scope) ?? new Set()).add(height))
    await check(scope)
  }

  for (const crossing of await page.locator('#plate-viii label').all()) {
    await crossing.click()
    await expect(crossing.getByRole('radio')).toBeChecked()
    await look('#plate-viii')
  }

  const harbor = page.locator('#plate-ix')
  for (const release of ['NOV 2025', 'JULY 2026']) {
    await harbor.getByText(release, { exact: true }).click()
    const log = harbor.getByRole('radiogroup', { name: 'Step through the call' })
    const steps = await log.getByRole('radio').all()
    expect(steps).toHaveLength(6)
    for (const [i, step] of steps.entries()) {
      await log.getByText(`${i + 1}`, { exact: true }).click()
      await expect(step).toBeChecked()
      await look('#plate-ix')
    }
  }

  for (const seen of heights.values()) expect([...seen]).toHaveLength(1)
}
