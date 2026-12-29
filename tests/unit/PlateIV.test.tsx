import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { PlateIV } from '@/plates/PlateIV'

const STATION_NAMES = [
  'Prompt',
  'Tokenization',
  'Embedding',
  'Attention',
  'Prediction',
  'Sampling',
  'Output',
]

const STATION_CAPTIONS = [
  'Raw text enters the chart.',
  'Cut into tokens with IDs.',
  'Each token becomes a vector.',
  'Each token weighs the ones before it.',
  'Odds over the vocabulary.',
  'One token is drawn.',
  'Reassembled into language.',
]

describe('PlateIV — The Inference Passage', () => {
  it('renders the canonical title row', () => {
    render(<PlateIV />)
    expect(screen.getByText('PLATE IV')).toBeInTheDocument()
    expect(screen.getByText('The Inference Passage')).toBeInTheDocument()
    expect(screen.getByText('PROJ. TRANSFORMER')).toBeInTheDocument()
  })

  it('renders the lede', () => {
    render(<PlateIV />)
    expect(screen.getByText(/A model writes one token at a time/)).toBeInTheDocument()
  })

  it('renders the seven stations in route order with ST. labels and captions', () => {
    render(<PlateIV />)
    for (let n = 1; n <= 7; n++) {
      expect(screen.getByText(`ST. 0${n}`)).toBeInTheDocument()
    }
    for (const caption of STATION_CAPTIONS) {
      expect(screen.getByText(caption)).toBeInTheDocument()
    }
    const names = STATION_NAMES.map((name) => screen.getByText(name))
    for (let i = 1; i < names.length; i++) {
      const previous = names[i - 1]
      const current = names[i]
      expect(
        previous.compareDocumentPosition(current) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy()
    }
  })

  it('draws a glyph card at every station', () => {
    const { container } = render(<PlateIV />)
    const stations = Array.from(container.querySelectorAll('ol > li'))
    expect(stations).toHaveLength(7)
    for (const station of stations) {
      expect(station.querySelectorAll('div[class*="h-[92px]"]')).toHaveLength(1)
    }
  })

  it('joins the stations in order, with a blue loop back for each new token', () => {
    const { container } = render(<PlateIV />)
    const routes = Array.from(container.querySelectorAll('path[data-from]')).map((el) => [
      el.getAttribute('data-from'),
      el.getAttribute('data-to'),
      el.classList.contains('stroke-blue') ? 'return' : 'route',
    ])
    expect(routes).toEqual([
      ['s1', 's2', 'route'],
      ['s2', 's3', 'route'],
      ['s3', 's4', 'route'],
      ['s4', 's5', 'route'],
      ['s5', 's6', 'route'],
      ['s6', 's7', 'route'],
      ['s6', 's3', 'return'],
    ])
    // The label over the loop is drawn; station 06 says the same in words.
    expect(screen.getByText('It goes back to station 03.')).toBeInTheDocument()
  })

  it('fills only the terminus (Output) dot gold', () => {
    const { container } = render(<PlateIV />)
    const dots = Array.from(container.querySelectorAll('div')).filter((el) =>
      el.className.includes('w-[15px]'),
    )
    expect(dots).toHaveLength(7)
    expect(dots.filter((el) => el.className.includes('bg-gold'))).toHaveLength(1)
    expect(dots[6]?.className).toContain('bg-gold')
  })

  it('writes more laps of thinking as effort goes up', () => {
    const { container } = render(<PlateIV />)
    const figures = () =>
      Array.from(container.querySelectorAll('[role="status"] dd')).map((el) => el.textContent)
    expect(screen.getByRole('radio', { name: 'HIGH' })).toBeChecked()
    expect(figures()).toEqual(['800', '150', '950'])

    fireEvent.click(screen.getByRole('radio', { name: 'LOW' }))
    expect(figures()).toEqual(['0', '100', '100'])

    fireEvent.click(screen.getByRole('radio', { name: 'MAX' }))
    expect(figures()).toEqual(['2,400', '200', '2,600'])
  })

  it('draws one square for every 25 tokens, on a chart that never changes size', () => {
    const { container } = render(<PlateIV />)
    const squares = () => Array.from(container.querySelectorAll('[class*="aspect-square"]'))
    const drawn = () => [
      squares().filter((el) => el.classList.contains('border-gold/80')).length,
      squares().filter((el) => el.classList.contains('bg-gold')).length,
    ]
    expect(squares()).toHaveLength(2600 / 25)
    expect(drawn()).toEqual([800 / 25, 150 / 25])
    fireEvent.click(screen.getByRole('radio', { name: 'MEDIUM' }))
    expect(squares()).toHaveLength(2600 / 25)
    expect(drawn()).toEqual([300 / 25, 125 / 25])
  })

  it('works out the wait from the laps', () => {
    render(<PlateIV />)
    // 150 and 950 tokens at 84 a second.
    expect(screen.getByText('1.8 s')).toBeInTheDocument()
    expect(screen.getByText('11.3 s')).toBeInTheDocument()
  })
})
