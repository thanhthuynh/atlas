import { test, expect } from '@playwright/test'
import { SECTION_IDS } from '../src/plates/plates.config'
import { SWAPPING_PLATES, eachDrawing } from './drawings'

/**
 * Every plate at the widths it is designed for. 320px is the narrowest phone, and
 * what a 1280px screen zoomed to 400% reports (WCAG 1.4.10). 720, 820, 1280 and
 * 1380px come just after the layout takes a step, when it has the least room.
 */
const WIDTHS = [320, 360, 390, 720, 768, 820, 1100, 1280, 1380, 1440]

/** Type floors, in px: any text, and running text in the body face. */
const LABEL_FLOOR = 12
const SENTENCE_FLOOR = 15
/** A shorter route is all arrowhead: its two stations are squeezed together. */
const ROUTE_FLOOR = 18

const NO_FAULTS = { tooSmall: [], outside: [], colliding: [], looseRoutes: [], squeezed: [] }

interface Checked {
  scope: string
  labelFloor: number
  sentenceFloor: number
  routeFloor: number
}

/** Runs in the page: what is wrong with the plates inside `scope`, as a reader sees them now. */
function findFaults({ scope, labelFloor, sentenceFloor, routeFloor }: Checked) {
  const tooSmall: string[] = []
  const outside: string[] = []
  const colliding: string[] = []
  const looseRoutes: string[] = []
  const squeezed: string[] = []

  for (const sheet of document.querySelectorAll<HTMLElement>(`${scope} [data-screen-label]`)) {
    const plate = sheet.dataset.screenLabel ?? ''
    const bounds = sheet.getBoundingClientRect()
    const lines: Array<{ text: string; rect: DOMRect }> = []

    const walker = document.createTreeWalker(sheet, NodeFilter.SHOW_TEXT)
    while (walker.nextNode()) {
      const node = walker.currentNode
      const text = node.textContent?.trim().slice(0, 40)
      if (!text || !node.parentElement) continue
      const range = document.createRange()
      range.selectNodeContents(node)
      const rects = [...range.getClientRects()].filter((rect) => rect.width > 0)
      if (rects.length === 0) continue

      const style = getComputedStyle(node.parentElement)
      // Text that only holds room for a longer version of itself.
      if (style.visibility === 'hidden') continue
      const size = parseFloat(style.fontSize)
      const floor = style.fontFamily.includes('Hanken') ? sentenceFloor : labelFloor
      if (size < floor) tooSmall.push(`${plate}: "${text}" at ${size}px`)

      // The panel that holds the text, or failing that the gold frame.
      const panel =
        node.parentElement.closest(
          '[data-station], .bg-card, [class*="bg-linear-to-b"], [data-screen-label]',
        ) ?? sheet
      const box = panel.getBoundingClientRect()
      const inset = panel === sheet ? 11 : 3
      for (const rect of rects) {
        if (rect.left < box.left + inset || rect.right > box.right - inset) {
          outside.push(`${plate}: "${text}"`)
        }
        lines.push({ text, rect })
      }
    }

    // Line boxes are taller than their letters, so compare the middles.
    lines.forEach((a, i) => {
      for (const b of lines.slice(i + 1)) {
        const slack = 0.22 * Math.min(a.rect.height, b.rect.height)
        const overlaps =
          a.rect.left < b.rect.right - 1 &&
          b.rect.left < a.rect.right - 1 &&
          a.rect.top + slack < b.rect.bottom - slack &&
          b.rect.top + slack < a.rect.bottom - slack
        if (overlaps) colliding.push(`${plate}: "${a.text}" and "${b.text}"`)
      }
    })

    if (bounds.left < 0 || bounds.right > window.innerWidth) outside.push(plate)
  }

  for (const path of document.querySelectorAll<SVGPathElement>(`${scope} path[data-from]`)) {
    const origin = path.ownerSVGElement?.getBoundingClientRect()
    const frame = path.closest('div')
    const length = path.getTotalLength()
    if (length < routeFloor) {
      squeezed.push(`${path.dataset.from} to ${path.dataset.to} is ${length.toFixed(1)}px`)
    }
    const ends = [
      [path.dataset.from, path.getPointAtLength(0)],
      [path.dataset.to, path.getPointAtLength(length)],
    ] as const
    for (const [station, point] of ends) {
      const box = frame?.querySelector(`[data-station="${station}"]`)?.getBoundingClientRect()
      if (!origin || !box) {
        looseRoutes.push(`no station ${station}`)
        continue
      }
      const [x, y] = [origin.left + point.x, origin.top + point.y]
      // How far the point is from the box's outline, inside or out.
      const gap = Math.max(box.left - x, x - box.right, box.top - y, y - box.bottom)
      if (Math.abs(gap) > 1) looseRoutes.push(`${station} missed by ${gap.toFixed(1)}px`)
    }
  }

  return { tooSmall, outside, colliding, looseRoutes, squeezed }
}

for (const width of WIDTHS) {
  test(`every plate reads cleanly at ${width}px`, async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width, height: 844 },
      isMobile: width < 640,
      hasTouch: width < 1024,
      reducedMotion: 'reduce',
    })
    const page = await context.newPage()
    await page.goto('/')
    await page.evaluate(() => document.fonts.ready)
    await expect(page.locator('main section')).toHaveCount(SECTION_IDS.length)
    // Soundings are closed until asked for; check what is inside them too.
    await page.evaluate(() =>
      document.querySelectorAll('details').forEach((el) => (el.open = true)),
    )

    const faults = (scope: string) =>
      page.evaluate(findFaults, {
        scope,
        labelFloor: LABEL_FLOOR,
        sentenceFloor: SENTENCE_FLOOR,
        routeFloor: ROUTE_FLOOR,
      })
    expect(await faults('main')).toEqual(NO_FAULTS)

    for (const id of SWAPPING_PLATES) {
      await eachDrawing(page, id, async () => {
        expect(await faults(`#${id}`)).toEqual(NO_FAULTS)
      })
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    await context.close()
  })
}

test('every sheet is revealed as a phone scrolls past it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await expect(page.locator('main section')).toHaveCount(SECTION_IDS.length)
  for (const section of await page.locator('main section').all()) {
    await section.evaluate((el) => el.scrollIntoView())
    await expect(section.locator('[data-screen-label]')).toHaveCSS('opacity', '1')
  }
})
