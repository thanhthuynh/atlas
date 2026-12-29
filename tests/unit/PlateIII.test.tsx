import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { PlateIII } from '@/plates/PlateIII'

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

  it('draws the vector-space survey with 7 bearing lines and 9 nodes', () => {
    const { container } = render(<PlateIII />)
    const svg = container.querySelector('svg')
    expect(svg).not.toBeNull()
    expect(svg?.getAttribute('viewBox')).toBe('0 0 640 400')
    // 3 solid near-doc bearings + 4 dashed far-doc bearings.
    expect(svg?.querySelectorAll('line')).toHaveLength(7)
    // Query dot + halo ring + 3 near docs + 4 far docs.
    expect(svg?.querySelectorAll('circle')).toHaveLength(9)
  })

  it('draws every document at a distance true to its similarity', () => {
    const { container } = render(<PlateIII />)
    const center = (el: Element | null) => [
      Number(el?.getAttribute('cx')),
      Number(el?.getAttribute('cy')),
    ]
    const [queryX = NaN, queryY = NaN] = center(container.querySelector('circle:not([data-score])'))
    const docs = Array.from(container.querySelectorAll('circle[data-score]'))
    expect(docs).toHaveLength(7)
    // One scale for all seven: survey units per point of similarity lost.
    const scales = docs.map((el) => {
      const [x = NaN, y = NaN] = center(el)
      return Math.hypot(x - queryX, y - queryY) / (1 - Number(el.getAttribute('data-score')))
    })
    scales.forEach((scale) => expect(scale).toBeCloseTo(scales[0] ?? NaN, 6))
  })

  it('labels the query, near docs, and far docs verbatim', () => {
    render(<PlateIII />)
    expect(screen.getByText('QUERY')).toBeInTheDocument()
    expect(screen.getByText('doc-14 · 0.91')).toBeInTheDocument()
    expect(screen.getByText('doc-22 · 0.84')).toBeInTheDocument()
    expect(screen.getByText('doc-07 · 0.87')).toBeInTheDocument()
    for (const score of ['0.52', '0.47', '0.41', '0.33']) {
      expect(screen.getByText(score)).toBeInTheDocument()
    }
    expect(screen.getByText('VECTOR STORE · 12,400 DOCS')).toBeInTheDocument()
  })

  it('lists the retrieved documents with token sizes and the injected total', () => {
    render(<PlateIII />)
    expect(screen.getByText('RETRIEVED → CONTEXT')).toBeInTheDocument()
    for (const id of ['doc-14', 'doc-07', 'doc-22']) {
      expect(screen.getByText(id)).toBeInTheDocument()
    }
    for (const score of ['0.91', '0.87', '0.84']) {
      expect(screen.getByText(score)).toBeInTheDocument()
    }
    for (const tokens of ['312 TOK', '540 TOK', '352 TOK']) {
      expect(screen.getByText(tokens)).toBeInTheDocument()
    }
    expect(screen.getByText('TOP-3 INJECTED')).toBeInTheDocument()
    expect(screen.getByText('1,204 TOK')).toBeInTheDocument()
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

  it('adds up what the looks brought into the window', () => {
    render(<PlateIII />)
    const panel = screen.getByRole('heading', { name: 'LOOKS → CONTEXT' }).parentElement
    const looks = Array.from(panel?.querySelectorAll('li') ?? [])
    expect(looks).toHaveLength(4)
    const tokens = looks.map((look) => parseInt(look.querySelector('span')?.textContent ?? '', 10))
    expect(tokens.reduce((sum, count) => sum + count, 0)).toBe(1180)
    expect(screen.getByText('1,180 TOK')).toBeInTheDocument()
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
