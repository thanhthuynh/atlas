import { test, expect } from '@playwright/test'
import { SECTION_IDS } from '../src/plates/plates.config'

test.describe('navigation shell', () => {
  test('rail click smooth-scrolls to the station and lights it up', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    await page.click('nav[aria-label="Stations"] a[data-route="plate-iii"]')
    await expect.poll(() => page.evaluate(() => window.location.hash)).toBe('#/plate-iii')
    const railItem = page.locator('nav[aria-label="Stations"] a[data-route="plate-iii"]')
    await expect(railItem).toHaveAttribute('aria-current', 'true')
  })

  test('keyboard pages with arrows and j/k', async ({ page }) => {
    // Reduced motion → instant jumps; rapid keypresses can't race a smooth
    // scroll (mid-flight the midpoint spy legitimately re-asserts neighbors).
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    await page.keyboard.press('j')
    await expect.poll(() => page.evaluate(() => window.location.hash)).toBe('#/plate-i')
    await page.keyboard.press('ArrowRight')
    await expect.poll(() => page.evaluate(() => window.location.hash)).toBe('#/plate-ii')
    await page.keyboard.press('k')
    await expect.poll(() => page.evaluate(() => window.location.hash)).toBe('#/plate-i')
    await page.keyboard.press('ArrowLeft')
    await expect.poll(() => page.evaluate(() => window.location.hash)).toBe('#/home')
  })

  test('header nav routes and tracks the active group', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    const nav = page.getByRole('navigation', { name: 'Primary' })
    await expect(nav.getByText('CHARTS')).toHaveAttribute('aria-current', 'true')
    await nav.getByText('GLOSSARY').click()
    await expect.poll(() => page.evaluate(() => window.location.hash)).toBe('#/gazetteer')
    await expect(nav.getByText('GLOSSARY')).toHaveAttribute('aria-current', 'true')
    await nav.getByText('ABOUT').click()
    await expect.poll(() => page.evaluate(() => window.location.hash)).toBe('#/about')
  })

  test('deep link lands the section under the header on a fresh load', async ({ page }) => {
    await page.goto('/#/plate-vi')
    await page.waitForLoadState('networkidle')
    await expect
      .poll(() =>
        page.evaluate(() => {
          const el = document.getElementById('plate-vi')
          return el ? Math.round(el.getBoundingClientRect().top) : 9999
        }),
      )
      .toBeLessThan(150)
  })

  test('the station rail hides below 1100px viewports', async ({ page }) => {
    await page.setViewportSize({ width: 900, height: 800 })
    await page.goto('/')
    const rail = page.locator('nav[aria-label="Stations"]')
    await expect(rail).toBeHidden()
    await page.setViewportSize({ width: 1280, height: 800 })
    await expect(rail).toBeVisible()

    // It has room for every name.
    await page.evaluate(() => document.fonts.ready)
    expect(await rail.evaluate((nav) => nav.scrollWidth - nav.clientWidth)).toBe(0)
  })

  test('deep link lands in the same place when the web fonts arrive late', async ({ page }) => {
    await page.route('**/*.woff2', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 900))
      await route.continue()
    })
    await page.goto('/#/plate-vii')
    await page.evaluate(() => document.fonts.ready)
    // 60px header plus the 26px gap above the sheet.
    await expect
      .poll(() =>
        page.evaluate(() =>
          Math.round(document.getElementById('plate-vii')?.getBoundingClientRect().top ?? NaN),
        ),
      )
      .toBe(86)
  })

  test('the skip link jumps past the header and rail', async ({ page }) => {
    await page.goto('/')
    await page.keyboard.press('Tab')
    await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.locator('main')).toBeFocused()
  })
})

test.describe('station menu', () => {
  test.use({ viewport: { width: 390, height: 844 }, contextOptions: { reducedMotion: 'reduce' } })

  test('takes the reader to the station they pick', async ({ page }) => {
    await page.goto('/')
    const menu = page.getByRole('navigation', { name: 'Station menu' })
    await expect(menu).toBeHidden()
    await page.getByRole('button', { name: 'MENU' }).click()
    await expect(menu.getByRole('link')).toHaveCount(SECTION_IDS.length)
    await menu.getByRole('link', { name: 'VI · SUBAGENTS', exact: true }).click()

    await expect(menu).toBeHidden()
    await expect.poll(() => page.evaluate(() => window.location.hash)).toBe('#/plate-vi')
    await expect(page.locator('#plate-vi')).toBeFocused()
    await expect(page.getByRole('heading', { name: 'The Scouting Party' })).toBeInViewport()
  })

  test('closes on Escape, handing focus back to its button', async ({ page }) => {
    await page.goto('/')
    const menu = page.getByRole('navigation', { name: 'Station menu' })
    const button = page.getByRole('button', { name: 'MENU' })
    await button.focus()
    await page.keyboard.press('Enter')
    await expect(menu).toBeVisible()
    await page.keyboard.press('Tab')
    await expect(menu.getByRole('link').first()).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()
    await expect(button).toBeFocused()
  })

  test('closes when the reader taps away', async ({ page }) => {
    await page.goto('/')
    const menu = page.getByRole('navigation', { name: 'Station menu' })
    await page.getByRole('button', { name: 'MENU' }).click()
    await expect(menu).toBeVisible()
    await page.mouse.click(40, 700)
    await expect(menu).toBeHidden()
  })
})
