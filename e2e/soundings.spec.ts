import { test, expect, type Page } from '@playwright/test'
import { lightsAt } from './drawings'

/**
 * The plates' controls, the gazetteer's search and the "Read the sounding"
 * panels, worked the way a reader would: by keyboard, and by touch.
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

test('arrow keys take a session from its start to the moment it compacts', async ({ page }) => {
  const plate = await openAt(page, 'plate-ii')
  const height = (await plate.boundingBox())?.height
  const reads = (layer: string) => plate.getByText(layer, { exact: true }).filter({ visible: true })
  await plate.getByRole('radio', { name: 'SESSION STARTS' }).focus()
  await expect(reads('SKILL, IN OUTLINE')).toHaveCount(1)
  await expect(reads('YOUR MESSAGE')).toHaveCount(0)

  await page.keyboard.press('ArrowRight')
  await expect(reads('YOUR MESSAGE')).toHaveCount(1)
  await page.keyboard.press('ArrowRight')
  await expect(reads('SKILL, IN FULL')).toHaveCount(1)
  await page.keyboard.press('ArrowRight')
  await expect(plate.getByRole('radio', { name: 'WINDOW COMPACTS' })).toBeChecked()
  await expect(reads('YOUR MESSAGE')).toHaveCount(0)
  await expect(reads('SUMMARY')).toHaveCount(1)

  expect((await plate.boundingBox())?.height).toBe(height)
  await expect(page).toHaveURL(/#\/plate-ii$/)
})

for (const motion of ['no-preference', 'reduce'] as const) {
  test(`arrow keys fetch more, and step back through a search, with motion set to ${motion}`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: motion })
    const plate = await openAt(page, 'plate-iii')
    const height = (await plate.boundingBox())?.height
    await plate.getByRole('slider', { name: /nearest documents/ }).focus()
    await page.keyboard.press('ArrowRight')
    await expect(plate.getByText('4 FETCHED')).toBeVisible()
    await expect(plate.getByText('1,614 TOK')).toBeVisible()
    await expect(plate.getByRole('status')).toContainText('one can mislead')
    // The ring grows to the fourth, or is simply there if the reader has asked for no motion.
    await expect(plate.locator('[data-reach]')).toHaveCSS(
      'transition-property',
      motion === 'reduce' ? 'none' : 'r',
    )

    // Tab goes on to the search, at the step it had reached.
    await page.keyboard.press('Tab')
    await expect(plate.getByRole('radio', { name: /^Answer/ })).toBeFocused()
    await page.keyboard.press('ArrowUp')
    await page.keyboard.press('ArrowUp')
    await expect(plate.getByText('3 LOOKS')).toBeVisible()
    await expect(plate.getByText('800 TOK')).toBeVisible()
    await expect(plate.locator('[aria-current="step"]')).toHaveAttribute('data-station', 'search')
    await expect(page).toHaveURL(/#\/plate-iii$/)
    expect((await plate.boundingBox())?.height).toBe(height)
  })
}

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
  test(`arrow keys send the lead out alone, with motion set to ${motion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: motion })
    const plate = await openAt(page, 'plate-vi')
    const height = (await plate.boundingBox())?.height
    await expect(plate.getByText('fresh window', { exact: true })).toHaveCount(3)

    await plate.getByRole('radio', { name: 'THREE SCOUTS' }).focus()
    await page.keyboard.press('ArrowRight')
    await expect(plate.getByRole('radio', { name: 'THE LEAD' })).toBeChecked()
    await expect(plate.getByText('same window', { exact: true })).toHaveCount(3)
    await expect(plate.getByText('58%')).toBeVisible()
    await expect(plate.getByRole('status')).toContainText('everything it reads stays in its window')
    await expect(page).toHaveURL(/#\/plate-vi$/)
    expect((await plate.boundingBox())?.height).toBe(height)

    // A light walks the trails one after another, unless the reader has asked for no motion.
    const lights = await lightsAt(plate.locator('.lap path'))
    expect(new Set(lights).size).toBe(motion === 'reduce' ? 0 : 6)
  })
}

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
    expect(await lightsAt(plate.locator('.lap path'))).toHaveLength(motion === 'reduce' ? 0 : 6)
    await expect(plate.locator('.lap path').last()).toHaveCSS('opacity', '0')
  })
}

for (const motion of ['no-preference', 'reduce'] as const) {
  test(`arrow keys change the crossing, with motion set to ${motion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: motion })
    const plate = await openAt(page, 'plate-viii')
    const height = (await plate.boundingBox())?.height
    await expect(plate.getByText('Check the figures')).toBeVisible()

    await plate.getByRole('radio', { name: /^Prompt chaining/ }).focus()
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('ArrowDown')
    await expect(plate.getByRole('radio', { name: /^Parallelization/ })).toBeChecked()
    await expect(plate.getByText('Check the figures')).toBeHidden()
    await expect(plate.getByText('Join it up')).toBeVisible()
    await expect(page).toHaveURL(/#\/plate-viii$/)
    expect((await plate.boundingBox())?.height).toBe(height)

    // A light runs along all eight legs, unless the reader has asked for no motion.
    expect(await lightsAt(plate.locator('.lap path'))).toHaveLength(motion === 'reduce' ? 0 : 8)
  })
}

test('arrow keys take a call into the harbor and home, in either release', async ({ page }) => {
  const plate = await openAt(page, 'plate-ix')
  const lit = plate.locator('[aria-current="step"]')
  await plate.getByRole('radio', { name: '1. ASK' }).focus()
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('ArrowDown')
  await expect(plate.getByRole('radio', { name: '3. ANY COPY' })).toBeChecked()
  await expect(lit).toHaveAttribute('data-station', 'copy-3')

  await plate.getByRole('radio', { name: 'JULY 2026' }).focus()
  await page.keyboard.press('ArrowLeft')
  await expect(plate.getByText('one copy of the server remembers it')).toBeVisible()
  await expect(plate.getByText('Nothing about this client.')).toBeHidden()

  // Past the chips, Tab lands on the log, at the first step of the other release.
  await page.keyboard.press('Tab')
  await expect(plate.getByRole('radio', { name: '1. CHECK IN' })).toBeFocused()
  await page.keyboard.press('ArrowUp')
  await expect(lit).toHaveAttribute('data-station', 'model')
  await expect(plate.locator('.trail-leg')).toHaveCount(4)
  await expect(page).toHaveURL(/#\/plate-ix$/)
})

for (const motion of ['no-preference', 'reduce'] as const) {
  test(`the space bar takes an add-on out, with motion set to ${motion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: motion })
    const plate = await openAt(page, 'plate-x')
    const height = (await plate.boundingBox())?.height
    const subagent = plate.getByRole('switch', { name: 'Subagent' })
    const floods = plate.getByText('Without it, the search runs here')
    await expect(floods).toBeHidden()

    await subagent.focus()
    await page.keyboard.press('Space')
    await expect(subagent).not.toBeChecked()
    await expect(floods).toBeVisible()
    await expect(plate.getByRole('status')).toHaveText('13,610 TOKENS BY THE END')
    expect((await plate.boundingBox())?.height).toBe(height)

    // The level rises, or is simply there if the reader has asked for no motion.
    const level = plate.getByText('13,010', { exact: true }).first()
    await expect(level).toHaveCSS('transition-duration', motion === 'reduce' ? '0s' : '0.32s')

    // Tab goes on to the next switch, and the arrows page nothing from here.
    await page.keyboard.press('Tab')
    await expect(plate.getByRole('switch', { name: 'Hook' })).toBeFocused()
    await page.keyboard.press('ArrowRight')
    await expect(page).toHaveURL(/#\/plate-x$/)
  })
}

for (const motion of ['no-preference', 'reduce'] as const) {
  test(`arrow keys change how many check, with motion set to ${motion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: motion })
    const plate = await openAt(page, 'plate-xi')
    const height = (await plate.boundingBox())?.height
    await plate.getByRole('radio', { name: 'THREE' }).focus()
    await expect(plate.getByText('LINE 3 SENDS 42 MORE')).toBeVisible()

    await page.keyboard.press('ArrowLeft')
    await expect(plate.getByRole('radio', { name: 'ONE', exact: true })).toBeChecked()
    await expect(plate.getByRole('status')).toContainText('so is a real hole: /exports')
    await expect(plate.getByText('LINE 3 SENDS 14 MORE')).toBeVisible()
    await expect(plate.getByText('7 pages to fix')).toBeVisible()
    await expect(page).toHaveURL(/#\/plate-xi$/)
    expect((await plate.boundingBox())?.height).toBe(height)

    // A light runs out and home, unless the reader has asked for no motion.
    expect(await lightsAt(plate.locator('.lap path'))).toHaveLength(motion === 'reduce' ? 0 : 6)
  })
}

for (const motion of ['no-preference', 'reduce'] as const) {
  test(`arrow keys walk the log to the release, with motion set to ${motion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: motion })
    const plate = await openAt(page, 'plate-xii')
    const phonesSay = async (branch: string, live: string) => {
      for (const [name, says] of [
        ['THE BRANCH', branch],
        ['THE LIVE SITE', live],
      ]) {
        const phone = plate.getByRole('heading', { name }).locator('..')
        await expect(phone).toHaveText(`${name} ${says}`, { useInnerText: true })
      }
    }
    const height = (await plate.boundingBox())?.height
    await plate.getByRole('radio', { name: 'BRIEF' }).focus()
    await phonesSay('No copy yet', 'Runs off both sides')

    for (const stop of ['PLAN', 'BUILD', 'TEST', 'REVIEW', 'APPROVE']) {
      await page.keyboard.press('ArrowDown')
      await expect(plate.getByRole('radio', { name: stop })).toBeChecked()
    }
    await phonesSay('Fits', '52 seconds to go')

    await page.keyboard.press('ArrowDown')
    await phonesSay('Merged', 'Fits')
    await expect(plate.getByText('LIVE · 20:49 UTC')).toBeVisible()
    await expect(page).toHaveURL(/#\/plate-xii$/)
    expect((await plate.boundingBox())?.height).toBe(height)

    // The sheets slide into the screen, and a light runs in to the stop, unless the reader has asked for no motion.
    await page.keyboard.press('ArrowUp')
    const running = await plate
      .locator('.trail-leg, g[style]')
      .evaluateAll((shapes) => shapes.flatMap((shape) => shape.getAnimations()).length)
    if (motion === 'reduce') expect(running).toBe(0)
    else expect(running).toBeGreaterThan(0)
  })
}

test('typing in the gazetteer narrows it, and never pages the atlas', async ({ page }) => {
  const plate = await openAt(page, 'gazetteer')
  await plate.getByRole('searchbox').focus()
  // K and the arrows page the atlas anywhere else.
  await page.keyboard.type('hooks')
  await page.keyboard.press('ArrowRight')
  await expect(plate.getByRole('status')).toHaveText('2 OF 55 TERMS')
  await expect(plate.getByRole('listitem')).toHaveCount(2)
  await expect(page).toHaveURL(/#\/gazetteer$/)
})

test('an empty search holds its place, even on a tall screen', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1600 })
  // The sheet's entrance would move the field while it is measured.
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const plate = await openAt(page, 'gazetteer')
  const field = plate.getByRole('searchbox')
  const top = (await field.boundingBox())?.y
  await field.fill('zeppelin')
  await expect(plate.getByRole('button', { name: 'Clear the search' })).toBeVisible()
  expect((await field.boundingBox())?.y).toBe(top)
  await expect(page).toHaveURL(/#\/gazetteer$/)
})

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })

  test('a tap picks a setting and opens a sounding', async ({ page }) => {
    const plate = await openAt(page, 'plate-i')
    await plate.getByText('WHEN FULL', { exact: true }).tap()
    await expect(plate.getByText('compacts at 967K')).toBeVisible()

    await plate.locator('summary').tap()
    await expect(plate.getByText('WORKED EXAMPLE')).toBeVisible()
  })

  test('a tap picks a moment, and shows what the model reads then', async ({ page }) => {
    const plate = await openAt(page, 'plate-ii')
    const summary = plate.getByText('SUMMARY', { exact: true })
    await expect(summary).toBeHidden()
    await plate.getByRole('radiogroup').getByText('WINDOW COMPACTS').tap()
    await expect(summary).toBeVisible()
    await expect(plate.getByRole('status')).toContainText('Your message is now only a summary')
  })

  test('a tap goes back to an earlier look, and what it had brought in', async ({ page }) => {
    const plate = await openAt(page, 'plate-iii')
    await expect(plate.getByText('1,180 TOK')).toBeVisible()
    await plate.getByText('Open session.ts').tap()
    await expect(plate.getByText('2 LOOKS')).toBeVisible()
    await expect(plate.getByText('760 TOK')).toBeVisible()
    await expect(plate.locator('[aria-current="step"]')).toHaveAttribute('data-station', 'open')
  })

  test('a tap has the lead do the reading, and its window fills', async ({ page }) => {
    const plate = await openAt(page, 'plate-vi')
    const floods = plate.getByText('116,000 tokens', { exact: true })
    await expect(floods).toBeHidden()
    await plate.getByRole('radiogroup').getByText('THE LEAD').tap()
    await expect(floods).toBeVisible()
    await expect(plate.getByText(/^SUBAGENT [ABC]$/)).toHaveCount(0)
  })

  test('a tap on the run log lights where that step happens', async ({ page }) => {
    const plate = await openAt(page, 'plate-v')
    await plate.getByText('41 pass, 0 fail.').tap()
    await expect(plate.locator('[aria-current="step"]')).toHaveAttribute('data-station', 'checks')
  })

  test('a tap picks a crossing, says when it fits and draws it', async ({ page }) => {
    const plate = await openAt(page, 'plate-viii')
    const crossing = plate.locator('label', { hasText: 'Evaluator-optimizer' })
    const fits = crossing.getByText('When you can say what good looks like')
    await expect(fits).toBeHidden()
    await crossing.tap()
    await expect(fits).toBeVisible()
    await expect(plate.getByText('NOTES', { exact: true })).toBeVisible()
    await expect(plate.getByText('2 calls a round, 6 at most')).toBeVisible()
  })

  test('a tap on a number takes the call one step on, and says what happens', async ({ page }) => {
    const plate = await openAt(page, 'plate-ix')
    const asks = plate.getByText('The model writes a call').last()
    const picks = plate.getByText('The gateway reads the label, not the contents')
    await expect(asks).toBeVisible()
    await expect(picks).toBeHidden()
    await plate
      .getByRole('radiogroup', { name: 'Step through the call' })
      .getByText('3', { exact: true })
      .tap()
    await expect(picks).toBeVisible()
    await expect(asks).toBeHidden()
    await expect(plate.locator('[aria-current="step"]')).toHaveAttribute('data-station', 'copy-3')
  })

  test('a tap anywhere on an add-on switches it off, and says what that costs', async ({
    page,
  }) => {
    const plate = await openAt(page, 'plate-x')
    const elsewhere = plate.getByText('The search runs somewhere else.')
    await expect(elsewhere).toBeVisible()
    await plate.getByText('A helper with a window of its own').tap()
    await expect(plate.getByRole('switch', { name: 'Subagent' })).not.toBeChecked()
    await expect(plate.getByText('+9,900 TOKENS')).toBeVisible()
    await expect(elsewhere).toBeHidden()
  })

  test('a tap sends the findings through unchecked', async ({ page }) => {
    const plate = await openAt(page, 'plate-xi')
    await expect(plate.getByText('6 pages to fix')).toBeVisible()
    await plate.getByText('NONE', { exact: true }).tap()
    await expect(plate.getByText('LINE 3 SENDS NOBODY')).toBeVisible()
    await expect(plate.getByText('14 pages to fix')).toBeVisible()
    await expect(plate.getByText('5 are real. 9 are false alarms.')).toBeVisible()
  })

  test('a tap on a stop opens its page of the log, under the two phones', async ({ page }) => {
    const plate = await openAt(page, 'plate-xii')
    await plate.locator('[data-station="TEST"]').tap()
    await expect(plate.getByRole('radio', { name: 'TEST' })).toBeChecked()
    await expect(plate.getByText('DOES EVERY SHEET FIT?')).toBeVisible()
    await expect(plate.getByText('THE ASK, IN SHORT')).toBeHidden()
    // On a phone the page tells the stop's story too, which a wide sheet prints beside it.
    await expect(plate.getByText(/A new test opens all 11 sheets/).last()).toBeVisible()
  })

  test('a tap picks one group of the gazetteer, and a search can leave it', async ({ page }) => {
    const plate = await openAt(page, 'gazetteer')
    await plate.getByRole('radiogroup').getByText('AGENTS').tap()
    await expect(plate.getByRole('status')).toHaveText('14 OF 55 TERMS')

    await plate.getByRole('searchbox').fill('mcp')
    await plate.getByRole('button', { name: 'Search all the terms' }).tap()
    await expect(plate.getByRole('radio', { name: 'ALL' })).toBeChecked()
    await expect(plate.getByRole('link', { name: /^MCP/ })).toBeVisible()
  })
})
