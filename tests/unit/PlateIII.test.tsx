import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { PlateIII } from '@/plates/PlateIII'

const survey = () => document.querySelector('svg') as SVGSVGElement
const numbers = (el: Element | null, ...names: string[]) =>
  names.map((name) => Number(el?.getAttribute(name) ?? NaN))

/** How far a document is drawn from the query. */
function distance(doc: Element) {
  const [queryX, queryY] = numbers(survey().querySelector('circle[r="8"]'), 'cx', 'cy')
  const [x, y] = numbers(doc, 'cx', 'cy')
  return Math.hypot(x - queryX, y - queryY)
}
const isGold = (el: Element) =>
  el.getAttribute('fill') === 'var(--color-gold)' ||
  el.getAttribute('stroke') === 'var(--color-gold)'

/** A panel's items that are in the window, and the total under them. */
function panel(heading: string, rows: string) {
  const box = screen.getByRole('heading', { name: heading }).parentElement as HTMLElement
  const items = Array.from(box.querySelectorAll<HTMLElement>(rows)).map((row) => ({
    name: row.querySelector('.font-display')?.textContent ?? '',
    tokens: parseInt(row.lastElementChild?.textContent || '0', 10),
    inside: row.querySelector('.font-display')?.classList.contains('text-ink-bright'),
  }))
  const [label, total] = Array.from(box.lastElementChild?.children ?? []).map(
    (el) => el.textContent ?? '',
  )
  return { items, inside: items.filter(({ inside }) => inside), label, total }
}
const fetched = () => panel('RETRIEVED → CONTEXT', 'li')
const looks = () => panel('LOOKS → CONTEXT', 'label')
const adds = (items: ReadonlyArray<{ tokens: number }>) =>
  `${items.reduce((sum, { tokens }) => sum + tokens, 0).toLocaleString('en-US')} TOK`

const fetchNearest = (count: number) =>
  fireEvent.change(screen.getByRole('slider'), { target: { value: `${count}` } })

describe('PlateIII', () => {
  it('renders the title row verbatim', () => {
    render(<PlateIII />)
    expect(screen.getByText('PLATE III')).toBeInTheDocument()
    expect(screen.getByText('Bearings from Afar')).toBeInTheDocument()
    expect(screen.getByText('SUBJECT · RETRIEVAL')).toBeInTheDocument()
  })

  it('renders the lede', () => {
    render(<PlateIII />)
    expect(
      screen.getByText(/One route takes bearings on a prepared store and fetches the nearest/),
    ).toBeInTheDocument()
  })

  it('surveys seven documents, and draws a bearing to each', () => {
    render(<PlateIII />)
    expect(survey().getAttribute('viewBox')).toBe('0 0 640 400')
    expect(survey().querySelectorAll('line')).toHaveLength(7)
    // The query, its halo and the ring, then the seven documents.
    expect(survey().querySelectorAll('circle:not([data-score])')).toHaveLength(3)
    expect(survey().querySelectorAll('circle[data-score]')).toHaveLength(7)
  })

  it('draws every document at a distance true to its similarity', () => {
    render(<PlateIII />)
    // One scale for all seven: survey units per point of similarity lost.
    const scales = Array.from(survey().querySelectorAll('circle[data-score]')).map(
      (doc) => distance(doc) / (1 - Number(doc.getAttribute('data-score'))),
    )
    expect(scales).toHaveLength(7)
    for (const scale of scales) expect(scale).toBeCloseTo(scales[0], 6)
  })

  it('labels the query and every document near it', () => {
    render(<PlateIII />)
    const chart = within(survey().parentElement as HTMLElement)
    for (const label of [
      'QUERY',
      'doc-14 · 0.91',
      'doc-07 · 0.87',
      'doc-22 · 0.84',
      'doc-31 · 0.52',
      'doc-09 · 0.47',
      '0.41',
      '0.33',
    ]) {
      expect(chart.getByText(label)).toBeInTheDocument()
    }
    expect(screen.getByText('VECTOR STORE · 12,400 DOCS')).toBeInTheDocument()
  })

  it('opens with the three nearest fetched', () => {
    render(<PlateIII />)
    const { items, inside, label, total } = fetched()
    expect(items.map(({ name }) => name)).toEqual([
      'When a login expires',
      'Session settings',
      'Staying signed in',
      'Password rules',
      'Booking a room',
    ])
    expect(inside.map(({ tokens }) => tokens)).toEqual([312, 540, 352])
    expect(label).toBe('3 FETCHED')
    expect(total).toBe('1,204 TOK')
  })

  it.each([
    [1, /never says when/],
    [2, /the second has the answer: after 30 minutes/],
    [3, /with the answer and a detail/],
    [4, /one can mislead/],
    [5, /costs tokens and adds nothing/],
  ])('fetches the %d nearest, and says what that is worth', (count, verdict) => {
    render(<PlateIII />)
    fetchNearest(count)
    const { items, inside, label, total } = fetched()
    expect(inside).toEqual(items.slice(0, count))
    expect(label).toBe(`${count} FETCHED`)
    expect(total).toBe(adds(inside))
    expect(screen.getByRole('slider')).toHaveAttribute(
      'aria-valuetext',
      `${count} of the nearest, ${total.replace('TOK', 'tokens')}`,
    )
    expect(screen.getByText(`TAKE TOP-${count}`)).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent(verdict)

    // The ring stops at the last one fetched, and holds no document that wasn't.
    const [reach] = numbers(survey().querySelector('[data-reach]'), 'r')
    const docs = Array.from(survey().querySelectorAll('circle[data-score]'))
    const reached = docs.filter((doc) => distance(doc) <= reach + 0.001)
    expect(reached).toHaveLength(count)
    expect(docs.filter(isGold)).toEqual(reached)
    expect(Math.max(...reached.map(distance))).toBeCloseTo(reach, 6)
    expect(Array.from(survey().querySelectorAll('line')).filter(isGold)).toHaveLength(count)
  })

  it('renders the five steps of the first route', () => {
    render(<PlateIII />)
    for (const step of [
      'EMBED QUERY',
      'SEARCH STORE',
      'RANK BY DISTANCE',
      'TAKE TOP-3',
      'ANSWER FROM SOURCES',
    ]) {
      expect(screen.getByText(step)).toBeInTheDocument()
    }
    for (const no of ['01', '02', '03', '04', '05']) {
      expect(screen.getByText(no)).toBeInTheDocument()
    }
    // Four gold arrows join the five stations.
    expect(screen.getAllByText('→')).toHaveLength(4)
  })

  it('draws the second route as a loop between searching and opening', () => {
    const { container } = render(<PlateIII />)
    const routes = Array.from(container.querySelectorAll('path[data-from]')).map((el) => [
      el.getAttribute('data-from'),
      el.getAttribute('data-to'),
      el.classList.contains('stroke-blue') ? 'return' : 'route',
    ])
    expect(routes).toEqual([
      ['ask', 'search', 'route'],
      ['search', 'open', 'route'],
      ['open', 'search', 'return'],
      ['open', 'answer', 'route'],
    ])
    expect(screen.getByText('Not enough yet? Search again.')).toBeInTheDocument()
  })

  it('opens at the end of the second route, with every look in the window', () => {
    render(<PlateIII />)
    expect(screen.getByRole('radio', { name: /^Answer/ })).toBeChecked()
    const { items, inside, label, total } = looks()
    expect(inside).toEqual(items)
    expect(label).toBe('4 LOOKS')
    expect(total).toBe('1,180 TOK')
  })

  it('goes back to any step of the search, and forward again', () => {
    render(<PlateIII />)
    const steps = within(
      screen.getByRole('radiogroup', { name: 'Step through the search' }),
    ).getAllByRole('radio')
    const walked = steps.map((step, i) => {
      fireEvent.click(step)
      expect(step).toBeChecked()
      const { items, inside, label, total } = looks()
      expect(inside).toEqual(items.slice(0, i + 1))
      expect(total).toBe(adds(inside))

      const lit = document.querySelectorAll<HTMLElement>('[aria-current="step"]')
      expect(lit).toHaveLength(1)
      // One leg lights, and it has a route to run along.
      const legs = document.querySelectorAll('.trail-leg')
      expect(legs).toHaveLength(1)
      expect(legs[0]).toHaveAttribute('d')
      return `${lit[0].dataset.station}, ${label}`
    })
    expect(walked).toEqual([
      'search, 1 LOOK',
      'open, 2 LOOKS',
      'search, 3 LOOKS',
      'open, 4 LOOKS',
      'answer, 4 LOOKS',
    ])
  })

  it('asks both routes the same question', () => {
    render(<PlateIII />)
    expect(screen.getAllByText(/“When does a login expire\?”/)).toHaveLength(2)
  })

  it('says when each route fits, what it needs and what to watch for', () => {
    render(<PlateIII />)
    for (const route of ['Search by meaning', 'Search as you go']) {
      const terms = screen
        .getByRole('heading', { name: route, level: 4 })
        .parentElement?.querySelectorAll('dt')
      expect(Array.from(terms ?? []).map((el) => el.textContent)).toEqual([
        'FITS',
        'NEEDS',
        'WATCH FOR',
      ])
    }
  })

  it('quotes the published failure rates', () => {
    render(<PlateIII />)
    for (const rate of ['5.7%', '3.7%', '2.9%', '1.9%']) {
      expect(screen.getByText(rate)).toBeInTheDocument()
    }
  })
})
