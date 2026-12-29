import { test, expect } from '@playwright/test'

/**
 * The controls and "Read the sounding" panels on Volume I, worked the way a
 * reader would: by keyboard, and by touch.
 */
test('a sounding opens and closes from the keyboard', async ({ page }) => {
  await page.goto('/#/plate-i')
  const sounding = page.locator('#plate-i details')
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
  await page.goto('/#/plate-iv')
  const plate = page.locator('#plate-iv')
  await expect(plate).toBeInViewport()

  await plate.getByRole('radio', { name: 'HIGH', exact: true }).focus()
  await page.keyboard.press('ArrowRight')
  await expect(plate.getByRole('radio', { name: 'XHIGH' })).toBeChecked()
  await expect(plate.getByRole('status')).toContainText('1,500')
  await expect(page).toHaveURL(/#\/plate-iv$/)
})

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })

  test('a tap picks a setting and opens a sounding', async ({ page }) => {
    await page.goto('/#/plate-i')
    const plate = page.locator('#plate-i')
    await plate.getByText('WHEN FULL', { exact: true }).tap()
    await expect(plate.getByText('compacts at 967K')).toBeVisible()

    await plate.locator('summary').tap()
    await expect(plate.getByText('WORKED EXAMPLE')).toBeVisible()
  })
})
