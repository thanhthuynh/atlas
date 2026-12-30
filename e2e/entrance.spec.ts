import { test, expect } from '@playwright/test'
import { SECTION_IDS } from '../src/plates/plates.config'

/** The entrance: a section fades in once, its lines draw themselves, and then only the ambient loops run. */

test('a line draws itself from one end to the other', async ({ page }) => {
  await page.goto('/#/plate-v')
  // Held halfway through, so it doesn't matter how fast the machine is.
  const halfway = await page.waitForFunction(() => {
    const line = document.querySelector<SVGGeometryElement>('#plate-v svg path:not(.trail-leg)')
    const timing = line?.getAnimations()[0]?.effect?.getComputedTiming()
    if (!line || !timing || timing.iterations !== 1) return null
    const [draw] = line.getAnimations()
    draw.pause()
    draw.currentTime = Number(timing.delay) + Number(timing.duration) / 2
    return { undrawn: parseFloat(getComputedStyle(line).strokeDashoffset) / line.getTotalLength() }
  })
  expect((await halfway.jsonValue())?.undrawn).toBeCloseTo(0.5, 1)
})

test('an entrance leaves no styles behind for React to trip on', async ({ page }) => {
  await page.goto('/#/plate-iii')
  const styled = () =>
    page
      .locator('#plate-iii svg :is(path, polyline, line, circle)')
      .evaluateAll(
        (shapes) =>
          shapes.filter((shape) => /dash|opacity|\br:/.test(shape.getAttribute('style') ?? ''))
            .length,
      )
  await expect.poll(styled).toBeGreaterThan(0)
  await expect.poll(styled).toBe(0)

  // From then on, the gold dashed routes flow.
  const flowing = await page
    .locator('#plate-iii svg [stroke-dasharray]')
    .evaluateAll((routes) => routes.flatMap((route) => route.getAnimations()).length)
  expect(flowing).toBeGreaterThan(0)
})

test('with reduced motion, everything is in place and nothing moves', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('[data-screen-label]')).toHaveCount(SECTION_IDS.length)
  expect(
    await page.evaluate(() => ({
      moving: document.getAnimations().length,
      hidden: [...document.querySelectorAll('[data-screen-label]')].filter(
        (sheet) => getComputedStyle(sheet).opacity !== '1',
      ).length,
    })),
  ).toEqual({ moving: 0, hidden: 0 })
})
