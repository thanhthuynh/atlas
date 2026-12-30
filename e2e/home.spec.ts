import { test, expect } from '@playwright/test'
import { COURSES } from '../src/plates/courses'
import { lightsAt } from './drawings'

/** The home chart: where its names sit, and the routes a reader can pick on it. */

for (const width of [1008, 1190, 1280, 1440, 1920]) {
  test(`every name on the chart stays on land at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await page.evaluate(() => document.fonts.ready)

    const atSea = await page.evaluate(() => {
      const chart = document.querySelector<SVGSVGElement>('#home svg[viewBox]')
      const toScreen = chart?.getScreenCTM()
      if (!chart || !toScreen) throw new Error('the chart is not drawn at this width')
      // The coast turns every few pixels, so if it crosses a name, one of its turns is inside.
      const coast = [...chart.querySelectorAll('defs polygon')].flatMap((land) =>
        (land.getAttribute('points') ?? '').split(' ').map((pair) => {
          const [x, y] = pair.split(',').map(Number)
          return new DOMPoint(x, y).matrixTransform(toScreen)
        }),
      )
      const names = [...document.querySelectorAll('#home a[data-route] > span:last-child > span')]
      if (names.length !== 24) throw new Error(`found ${names.length} lines of names`)
      return names
        .filter((name) => {
          const range = document.createRange()
          range.selectNodeContents(name)
          const box = range.getBoundingClientRect()
          // A line box is taller than its letters.
          const slack = 0.2 * box.height
          return coast.some(
            ({ x, y }) =>
              x > box.left && x < box.right && y > box.top + slack && y < box.bottom - slack,
          )
        })
        .map((name) => name.textContent)
    })
    expect(atSea).toEqual([])
  })
}

for (const motion of ['no-preference', 'reduce'] as const) {
  test(`arrow keys pick a route, with motion set to ${motion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: motion })
    await page.goto('/')
    const home = page.locator('#home')
    await home.getByRole('radio', { name: 'ALL PLATES' }).focus()
    await page.keyboard.press('ArrowRight')
    await expect(home.getByRole('radio', { name: 'NEW TO AI' })).toBeChecked()
    await expect(home.getByRole('link', { name: '5 PLATE XII Shipping a Change' })).toBeVisible()
    await expect(page).toHaveURL(/(#\/home)?$/)

    // The legs light one after another, unless the reader has asked for no motion.
    const legs = home.locator('.trail-leg')
    await expect(legs).toHaveCount(4)
    expect(await lightsAt(legs)).toEqual(
      motion === 'reduce' ? [] : ['0s', '0.32s', '0.64s', '0.96s'],
    )
  })
}

for (const [device, viewport] of [
  ['desktop', { width: 1280, height: 800 }],
  ['phone', { width: 390, height: 844 }],
] as const) {
  test(`a picked route can be followed from stop to stop on a ${device}`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    const { label, stops } = COURSES[1]
    await page.locator('#home').getByText(label, { exact: true }).click()
    await page.getByRole('link', { name: /^Start at/ }).click()

    for (const [i, stop] of stops.entries()) {
      await expect(page).toHaveURL(new RegExp(`#/${stop}$`))
      await expect(page.locator(`#${stop}`)).toBeFocused()
      await expect(page.locator(`#${stop}`)).toContainText(`STOP ${i + 1} OF 5`)
      await page
        .locator(`#${stop}`)
        .getByRole('link', { name: /^(Next|Last) stop/ })
        .click()
    }
    await expect(page).toHaveURL(/#\/home$/)
    await expect(page.locator('#home').getByRole('radio', { name: label })).toBeChecked()
  })
}
