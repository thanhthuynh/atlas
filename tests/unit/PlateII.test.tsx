import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { PlateII } from '@/plates/PlateII'

/** One layer's row, by name. */
function layer(name: string): HTMLElement {
  const row = screen.getByRole('heading', { name, level: 4 }).closest('li')
  if (!row) throw new Error(`no layer called ${name}`)
  return row
}

describe('PlateII', () => {
  it('renders the title row and lede', () => {
    render(<PlateII />)
    expect(screen.getByText('PLATE II')).toBeInTheDocument()
    expect(screen.getByText('Standing Orders')).toBeInTheDocument()
    expect(screen.getByText('SUBJECT · INSTRUCTIONS')).toBeInTheDocument()
    expect(
      screen.getByText(/A model begins each session knowing nothing about you/),
    ).toBeInTheDocument()
  })

  it('lists the five layers in the order they load', () => {
    render(<PlateII />)
    const names = screen.getAllByRole('heading', { level: 4 }).map((el) => el.textContent)
    expect(names).toEqual(['System prompt', 'Project file', 'Memory', 'Skill', 'Your message'])
  })

  it('says in words when each layer loads and what compaction leaves of it', () => {
    render(<PlateII />)
    expect(layer('System prompt')).toHaveTextContent('Loads first; still applies after compaction.')
    for (const name of ['Project file', 'Memory']) {
      expect(layer(name)).toHaveTextContent(
        'Loads at the start; read from disk again after compaction.',
      )
    }
    expect(layer('Skill')).toHaveTextContent('Only its description loads at the start.')
    expect(layer('Your message')).toHaveTextContent('survives compaction only as part of a summary')
  })

  it('marks each entry into the window on the layer’s track', () => {
    render(<PlateII />)
    const marks = (name: string) => {
      const track = layer(name).querySelector('[aria-hidden="true"]')
      return Array.from(track?.children ?? []).map((moment) => {
        const dot = moment.querySelector('[class*="rounded-full"]')
        if (!dot) return '-'
        return dot.className.includes('bg-gold') ? 'full' : 'outline'
      })
    }
    expect(marks('System prompt')).toEqual(['full', '-', '-', '-'])
    expect(marks('Project file')).toEqual(['full', '-', '-', 'full'])
    expect(marks('Skill')).toEqual(['outline', '-', 'full', 'full'])
    expect(marks('Your message')).toEqual(['-', 'full', '-', 'outline'])
  })

  it('names what a system prompt sets', () => {
    render(<PlateII />)
    const terms = screen
      .getByRole('heading', { name: 'WHAT A SYSTEM PROMPT SETS' })
      .parentElement?.querySelectorAll('dt')
    expect(Array.from(terms ?? []).map((el) => el.textContent)).toEqual([
      'Role',
      'Voice & Tone',
      'Boundaries',
      'Tools',
      'Format',
      'Knowledge',
    ])
  })

  it('warns that instructions steer but do not bind', () => {
    render(<PlateII />)
    expect(screen.getByText('A REQUEST, NOT A GUARANTEE')).toBeInTheDocument()
    expect(screen.getByText(/a hook, a permission rule or a test/)).toBeInTheDocument()
  })

  it('adds up what loads before the first word', () => {
    const { container } = render(<PlateII />)
    const bars = container.querySelector<HTMLElement>('details dl')
    if (!bars) throw new Error('no worked example')
    const counts = within(bars)
      .getAllByRole('definition', { hidden: true })
      .map((el) => Number(el.textContent?.replace(',', '')))
    expect(counts.reduce((sum, count) => sum + count, 0)).toBe(7850)
    expect(screen.getByText('7,850 tokens before the first word')).toBeInTheDocument()
  })
})
