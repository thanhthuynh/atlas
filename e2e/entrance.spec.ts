import { test, expect } from '@playwright/test'
import { SECTION_IDS } from '../src/plates/plates.config'

/** The entrance: a section fades in once, its lines draw themselves, and then only the ambient loops run. */

test('lines draw themselves from one end to the other, dotted ones in their own dots', async ({
  page,
}) => {
  await page.goto('/')
  // Caught as they start, then held at two moments, so it doesn't matter how fast the machine is.
  const lines = await page.evaluate(async () => {
    const routes = [...document.querySelectorAll<SVGGeometryElement>('#plate-v svg [marker-end]')]
    document.getElementById('plate-v')?.scrollIntoView({ behavior: 'instant' })
    while (!routes[0].getAnimations().length) await new Promise(requestAnimationFrame)
    return routes.map((route) => {
      const [draw] = route.getAnimations()
      const { delay, duration } = draw.effect!.getComputedTiming()
      const offsetAt = (progress: number) => {
        draw.currentTime = Number(delay) + Number(duration) * progress
        return parseFloat(getComputedStyle(route).strokeDashoffset)
      }
      return {
        length: route.getTotalLength(),
        dots: getComputedStyle(route).strokeDasharray.startsWith('2px, 7px, 2px, 7px'),
        start: offsetAt(0),
        halfway: offsetAt(0.5),
      }
    })
  })
  expect(lines.length).toBeGreaterThan(0)
  for (const { length, dots, start, halfway } of lines) {
    // Past the end of a line there is only gap, so an offset of its length hides it.
    expect(start).toBeGreaterThan(length - 0.01)
    expect(halfway).toBeCloseTo(start / 2, 1)
    expect(dots).toBe(true)
  }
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

test('the ambient loops wait while their section is off the screen', async ({ page }) => {
  await page.goto('/')
  const goTo = (id: string) =>
    page.locator(`#${id}`).evaluate((el) => el.scrollIntoView({ behavior: 'instant' }))
  const loops = (state: AnimationPlayState) =>
    page
      .locator('#plate-vii')
      .evaluate(
        (plate, state) =>
          plate
            .getAnimations({ subtree: true })
            .filter((a) => a.effect?.getTiming().iterations === Infinity && a.playState === state)
            .length,
        state,
      )

  await goTo('plate-vii')
  await expect.poll(() => loops('running')).toBeGreaterThan(0)
  await goTo('gazetteer')
  await expect.poll(() => loops('paused')).toBeGreaterThan(0)
  await expect.poll(() => loops('running')).toBe(0)
  await goTo('plate-vii')
  await expect.poll(() => loops('running')).toBeGreaterThan(0)
  await expect.poll(() => loops('paused')).toBe(0)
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
