import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { AtlasNavProvider } from '@/app/AtlasNav'
import { PlateXII } from '@/plates/PlateXII'

const NAMES = ['BRIEF', 'PLAN', 'BUILD', 'TEST', 'REVIEW', 'APPROVE', 'RELEASE']

const go = vi.fn()

const radio = (name: string) => screen.getByRole('radio', { name })
const pick = (name: string) => fireEvent.click(radio(name))

/** Of several drawings or texts in one cell, the one that shows. */
function shown(cell: Element | null | undefined): HTMLElement {
  const visible = Array.from(cell?.children ?? []).filter(
    (child) => !child.classList.contains('invisible'),
  )
  expect(visible).toHaveLength(1)
  return visible[0] as HTMLElement
}

/** One of the two phones: how wide its sheets are drawn, and what it says. */
function phone(name: 'THE BRANCH' | 'THE LIVE SITE') {
  const side = screen.getByRole('heading', { name }).parentElement
  const [around, inside] = Array.from(side?.querySelectorAll<SVGGElement>('g[style]') ?? [])
  // What runs off the screen is the same drawing as what is on it.
  expect(around.getAttribute('style')).toBe(inside.getAttribute('style'))
  return {
    width:
      inside.style.opacity === '0'
        ? 0
        : Math.round(787 * Number(/scale\((.+?)\)/.exec(inside.style.transform)?.[1])),
    says: shown(side?.querySelector('p > span')).textContent,
  }
}

/** The page of the log for the picked stop. */
const page = () =>
  shown(
    screen.getAllByText('CONTEXT')[0].closest('dl')?.parentElement?.parentElement?.parentElement,
  )

describe('PlateXII — The Ship’s Log', () => {
  beforeEach(() => {
    go.mockClear()
    render(
      <AtlasNavProvider value={{ active: 'plate-xii', go }}>
        <PlateXII />
      </AtlasNavProvider>,
    )
  })

  it('renders the title row and lede', () => {
    expect(screen.getByText('PLATE XII')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'The Ship’s Log' })).toBeInTheDocument()
    expect(screen.getByText('SUBJECT · SHIPPING')).toBeInTheDocument()
    expect(screen.getByText(/a\s+person had to say yes/)).toBeInTheDocument()
  })

  it('runs seven stops from brief to release, one route between each and the next', () => {
    const stops = screen.getAllByRole('radio')
    expect(stops.map((stop) => stop.getAttribute('aria-label'))).toEqual(NAMES)
    const routes = Array.from(document.querySelectorAll<SVGPathElement>('path[data-from]'))
    expect(routes.map(({ dataset }) => [dataset.from, dataset.to])).toEqual(
      NAMES.slice(1).map((to, i) => [NAMES[i], to]),
    )
  })

  it('starts at the brief, with a broken site and nobody at work on it', () => {
    expect(radio('BRIEF')).toBeChecked()
    expect(document.querySelectorAll('.trail-leg')).toHaveLength(0)
    expect(phone('THE BRANCH')).toEqual({ width: 0, says: 'No copy yet' })
    expect(phone('THE LIVE SITE')).toEqual({ width: 787, says: 'Runs off both sides' })
  })

  it('repairs the branch at the build, and leaves what visitors see alone until the release', () => {
    const fits = { width: 374, says: 'Fits' }
    for (const name of ['BUILD', 'TEST', 'REVIEW']) {
      pick(name)
      expect(phone('THE BRANCH')).toEqual(fits)
      expect(phone('THE LIVE SITE')).toEqual({ width: 787, says: 'Runs off both sides' })
    }
    // A yes is not a release: the build still has to run.
    pick('APPROVE')
    expect(phone('THE LIVE SITE')).toEqual({ width: 787, says: '52 seconds to go' })
    pick('RELEASE')
    expect(phone('THE BRANCH')).toEqual({ width: 0, says: 'Merged' })
    expect(phone('THE LIVE SITE')).toEqual(fits)
  })

  it.each(NAMES.map((name, i) => [name, i] as const))(
    'opens %s at its own page, and lights the way in',
    (name, i) => {
      pick(name)
      expect(radio(name)).toBeChecked()
      expect(document.querySelectorAll('.trail-leg')).toHaveLength(i === 0 ? 0 : 1)

      const facts = page()
      expect(within(facts).getByText(name)).toBeInTheDocument()
      // The same words that a wide sheet prints beside the stop.
      const described = document.getElementById(radio(name).getAttribute('aria-describedby') ?? '')
      expect(facts).toHaveTextContent(described?.textContent ?? 'nothing')
      expect(
        within(facts)
          .getAllByRole('term', { hidden: true })
          .map((term) => term.textContent),
      ).toEqual(expect.arrayContaining(['CONTEXT', 'TOOLS', 'DECISION', 'WHY']))
    },
  )

  it('shows what was left behind: the repair, the test and the record', () => {
    pick('BUILD')
    expect(page()).toHaveTextContent('+ const vw = document.documentElement.clientWidth')
    pick('TEST')
    expect(page()).toHaveTextContent('Old code11 of 11 run offFAIL')
    expect(page()).toHaveTextContent('New code0 of 11 run offPASS')
    pick('APPROVE')
    expect(within(page()).getByRole('link', { name: 'Pull request 25' })).toHaveAttribute(
      'href',
      'https://github.com/thanhthuynh/llm-visualization/pull/25',
    )
  })

  it('gives the same seven stops for any project, each with a plate to go to', () => {
    const list = screen.getByText('THE SAME STOPS, FOR ANY PROJECT').parentElement
    const rows = within(list as HTMLElement).getAllByRole('listitem')
    expect(rows.map((row) => within(row).getByRole('heading').textContent)).toEqual(NAMES)
    for (const row of rows) expect(within(row).getByRole('link')).toBeInTheDocument()

    fireEvent.click(within(rows[3]).getByRole('link', { name: 'X · The Chandlery' }))
    expect(go).toHaveBeenCalledWith('plate-x')
  })

  it('measures the repair, and owns up to what it made worse', () => {
    const rows = screen.getAllByRole('row', { hidden: true }).map((row) => row.textContent)
    expect(rows).toEqual([
      'ON A 390 PX PHONEBEFOREAFTER',
      'Width the code was told835 px390 px',
      'Width of a sheet787 px374 px',
      'Sheets off the screen11 of 110 of 11',
      'Smallest text5.5 px2.6 px',
    ])
    expect(screen.getByText(/text\s+shrank too/)).toBeInTheDocument()
  })
})
