import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { SECTION_IDS } from '../src/plates/plates.config'
import { SWAPPING_PLATES, eachDrawing } from './drawings'

/**
 * The atlas is one document, so one pass covers every section. axe cannot
 * read a colour through a gradient, so the decorative layers are flattened to
 * the lightest colour they reach before contrast is checked.
 */
const FLATTENED = `
  .survey-grid, .survey-grid-bright, .hero-vignette, .tick-strip, .waterlines { background: none }
  [class*='bg-linear-to-b'] {
    background: color-mix(in srgb, var(--color-panel) 50%, var(--color-sheet))
  }
`

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

/** What axe objects to, in the whole page or one part of it. */
async function objections(page: Page, part?: string) {
  const axe = new AxeBuilder({ page }).withTags(TAGS)
  const { violations } = await (part ? axe.include(part) : axe).analyze()
  return violations.map(({ id, nodes }) => ({ id, nodes: nodes.map((node) => node.html) }))
}

for (const [device, width] of [
  ['phone', 390],
  ['desktop', 1440],
] as const) {
  test(`every section passes axe at ${device} width`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await page.evaluate(() => document.fonts.ready)
    await expect(page.locator('main section')).toHaveCount(SECTION_IDS.length)
    await page.evaluate(() =>
      document.querySelectorAll('details').forEach((el) => (el.open = true)),
    )
    await page.addStyleTag({ content: FLATTENED })
    expect(await objections(page)).toEqual([])
  })
}

for (const id of SWAPPING_PLATES) {
  test(`every drawing a reader can pick on ${id} passes axe`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await page.addStyleTag({ content: FLATTENED })
    await eachDrawing(page, id, async () => {
      expect(await objections(page, `#${id}`)).toEqual([])
    })
  })
}

test('the open station menu passes axe', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.getByRole('button', { name: 'MENU' }).click()
  await expect(page.getByRole('navigation', { name: 'Station menu' })).toBeVisible()
  expect(await objections(page, '#station-menu')).toEqual([])
})
