import { test, expect, type Page } from '@playwright/test'

/**
 * The plates' controls and "Read the sounding" panels, worked the way a reader
 * would: by keyboard, and by touch.
 */

/** Open the page at a plate and wait for it to land, which takes focus there. */
async function openAt(page: Page, id: string) {
  await page.goto(`/#/${id}`)
  const plate = page.locator(`#${id}`)
  await expect(plate).toBeFocused()
  // It lands once more when the fonts are in.
  await page.evaluate(() => document.fonts.ready)
  return plate
}

test('a sounding opens and closes from the keyboard', async ({ page }) => {
  const sounding = (await openAt(page, 'plate-i')).locator('details')
  const example = sounding.getByText('WORKED EXAMPLE')
  await expect(example).toBeHidden()

  await sounding.locator('summary').focus()
  await page.keyboard.press('Enter')
  await expect(example).toBeVisible()
  await expect(sounding.getByRole('link', { name: 'Prompt caching' })).toBeVisible()

  await page.keyboard.press('Enter')
  await expect(example).toBeHidden()
  await expect(page).toHaveURL(/#\/plate-i$/)
})

test('arrow keys work a plate’s controls and leave the page where it is', async ({ page }) => {
  const plate = await openAt(page, 'plate-iv')
  await plate.getByRole('radio', { name: 'HIGH', exact: true }).focus()
  await page.keyboard.press('ArrowRight')
  await expect(plate.getByRole('radio', { name: 'XHIGH' })).toBeChecked()
  await expect(plate.getByRole('status')).toContainText('1,500')
  await expect(page).toHaveURL(/#\/plate-iv$/)
})

test('the run log walks the agent round its loop from the keyboard', async ({ page }) => {
  const plate = await openAt(page, 'plate-v')
  const lit = plate.locator('[aria-current="step"]')
  await plate.getByRole('radio').first().focus()
  await expect(lit).toHaveAttribute('data-station', 'model')

  await page.keyboard.press('ArrowDown')
  await expect(lit).toHaveAttribute('data-station', 'tools')
  await expect(plate.locator('.trail-leg')).toHaveCount(2)
  await expect(page).toHaveURL(/#\/plate-v$/)
})

for (const motion of ['no-preference', 'reduce'] as const) {
  test(`the session dial moves the build on, with motion set to ${motion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: motion })
    const plate = await openAt(page, 'plate-vii')
    await expect(plate.getByText('2 OF 4 DONE')).toBeVisible()

    await plate.getByRole('slider', { name: 'Session' }).focus()
    await page.keyboard.press('ArrowRight')
    await expect(plate.getByText('Merge duplicates, again.')).toBeVisible()
    await expect(plate.getByText('3 OF 4 DONE')).toBeVisible()
    await expect(page).toHaveURL(/#\/plate-vii$/)

    // One light goes round, unless the reader has asked for no motion.
    const running = await plate
      .locator('.lap path')
      .evaluateAll((legs) => legs.flatMap((leg) => leg.getAnimations()).length)
    expect(running).toBe(motion === 'reduce' ? 0 : 6)
    await expect(plate.locator('.lap path').last()).toHaveCSS('opacity', '0')
  })
}

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })

  test('a tap picks a setting and opens a sounding', async ({ page }) => {
    const plate = await openAt(page, 'plate-i')
    await plate.getByText('WHEN FULL', { exact: true }).tap()
    await expect(plate.getByText('compacts at 967K')).toBeVisible()

    await plate.locator('summary').tap()
    await expect(plate.getByText('WORKED EXAMPLE')).toBeVisible()
  })

  test('a tap on the run log lights where that step happens', async ({ page }) => {
    const plate = await openAt(page, 'plate-v')
    await plate.getByText('41 pass, 0 fail.').tap()
    await expect(plate.locator('[aria-current="step"]')).toHaveAttribute('data-station', 'checks')
  })
})
