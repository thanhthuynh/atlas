import { expect, type Page } from '@playwright/test'

/**
 * Plate VIII swaps one drawing for another in the same space. A check that
 * looks at the page once sees only the first, so this shows each in turn, and
 * holds them to one height: picking must never move the page.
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

  for (const seen of heights.values()) expect([...seen]).toHaveLength(1)
}
