import { expect, type Locator, type Page } from '@playwright/test'

/**
 * Some plates swap what they draw in the same space. A check that looks at the
 * page once sees only the first drawing, so each of them has a walk here that
 * takes it through the rest.
 */
type Walk = (plate: Locator, look: () => Promise<void>) => Promise<void>

/** One set of radio buttons, each with a drawing of its own. */
const pickEach: Walk = async (plate, look) => {
  for (const option of await plate.locator('label').all()) {
    await option.click()
    await expect(option.getByRole('radio')).toBeChecked()
    await look()
  }
}

const WALKS = {
  home: pickEach,

  'plate-ii': pickEach,

  'plate-iii': async (plate, look) => {
    for (const count of ['1', '2', '3', '4', '5']) {
      await plate.getByRole('slider').fill(count)
      await expect(plate.getByText(`${count} FETCHED`)).toBeVisible()
      await look()
    }
    await pickEach(plate, look)
  },

  'plate-vi': pickEach,

  'plate-viii': pickEach,

  'plate-ix': async (plate, look) => {
    for (const release of ['NOV 2025', 'JULY 2026']) {
      await plate.getByText(release, { exact: true }).click()
      const log = plate.getByRole('radiogroup', { name: 'Step through the call' })
      const steps = await log.getByRole('radio').all()
      expect(steps).toHaveLength(6)
      for (const [i, step] of steps.entries()) {
        await log.getByText(`${i + 1}`, { exact: true }).click()
        await expect(step).toBeChecked()
        await look()
      }
    }
  },

  'plate-x': async (plate, look) => {
    await look()
    for (const addOn of await plate.locator('label').all()) {
      await addOn.click()
      await expect(addOn.getByRole('switch')).not.toBeChecked()
      await look()
      await addOn.click()
    }
  },

  'plate-xi': pickEach,

  'plate-xii': pickEach,
} satisfies Record<string, Walk>

export type SwappingPlate = keyof typeof WALKS
export const SWAPPING_PLATES = Object.keys(WALKS) as SwappingPlate[]

/** Checks a plate at each of its drawings, and holds them to one height: picking must never move the page. */
export async function eachDrawing(page: Page, id: SwappingPlate, check: () => Promise<void>) {
  const plate = page.locator(`#${id}`)
  const heights = new Set<number>()
  await WALKS[id](plate, async () => {
    heights.add(await plate.evaluate((el) => Math.round(el.getBoundingClientRect().height)))
    await check()
  })
  expect([...heights], `${id} changed height`).toHaveLength(1)
}

/** When each of these legs lights, for the ones set to move. It reads their styles, not the clock, so a slow machine sees the same thing. */
export const lightsAt = (legs: Locator) =>
  legs.evaluateAll((all) =>
    all
      .map((leg) => getComputedStyle(leg))
      .filter((style) => style.animationName !== 'none')
      .map((style) => style.animationDelay),
  )
