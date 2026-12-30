import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { PlateII } from '@/plates/PlateII'

/** One layer's row, by name. */
function layer(name: string): HTMLElement {
  const row = screen.getByRole('heading', { name, level: 4 }).closest('li')
  if (!row) throw new Error(`no layer called ${name}`)
  return row
}

const MOMENTS = ['SESSION STARTS', 'YOU ASK', 'A SKILL FITS', 'WINDOW COMPACTS']
const pick = (moment: string) => fireEvent.click(screen.getByRole('radio', { name: moment }))

/** What the model reads at the moment that is picked, top to bottom. */
function inTheWindow() {
  const panel = screen.getByRole('heading', { name: 'WHAT THE MODEL READS' }).parentElement
  const lists = Array.from(panel?.querySelectorAll('ol') ?? [])
  expect(lists).toHaveLength(MOMENTS.length)
  const shown = lists.filter((list) => !list.closest('.invisible'))
  expect(shown).toHaveLength(1)
  return Array.from(shown[0].children).map((passage) => {
    const [dot, layer] = Array.from(passage.children)
    return {
      layer: layer.textContent ?? '',
      mark: dot.className.includes('bg-gold') ? 'full' : 'outline',
      arrives: passage.hasAttribute('data-arrives'),
    }
  })
}

/** A layer's marks on its track, one for each moment. */
function marks(name: string) {
  const track = layer(name).querySelector('[aria-hidden="true"]')
  return Array.from(track?.children ?? []).map((moment) => {
    const dot = moment.querySelector('[class*="rounded-full"]')
    if (!dot) return '-'
    return dot.className.includes('bg-gold') ? 'full' : 'outline'
  })
}

/** The row of the chart that each passage in the window belongs to. */
const ROWS: Record<string, string> = {
  'SYSTEM PROMPT': 'System prompt',
  'PROJECT FILE': 'Project file',
  MEMORY: 'Memory',
  'SKILL, IN OUTLINE': 'Skill',
  'SKILL, IN FULL': 'Skill',
  'YOUR MESSAGE': 'Your message',
  SUMMARY: 'Your message',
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
    expect(marks('System prompt')).toEqual(['full', '-', '-', '-'])
    expect(marks('Project file')).toEqual(['full', '-', '-', 'full'])
    expect(marks('Skill')).toEqual(['outline', '-', 'full', 'full'])
    expect(marks('Your message')).toEqual(['-', 'full', '-', 'outline'])
  })

  it('opens before the reader has typed a word', () => {
    render(<PlateII />)
    expect(screen.getByRole('radio', { name: 'SESSION STARTS' })).toBeChecked()
    expect(inTheWindow().map(({ layer }) => layer)).toEqual([
      'SYSTEM PROMPT',
      'PROJECT FILE',
      'MEMORY',
      'SKILL, IN OUTLINE',
    ])
    expect(screen.getByRole('status')).toHaveTextContent(
      'Four layers are loaded before you type a word. One, the skill, is only an outline.',
    )
  })

  it('keeps what was there, and adds what arrives, until the window compacts', () => {
    render(<PlateII />)
    const layers = MOMENTS.map((moment) => {
      pick(moment)
      return inTheWindow().map(({ layer }) => layer)
    })
    const [start, ask, skill, compacted] = layers
    expect(ask).toEqual([...start, 'YOUR MESSAGE'])
    expect(skill).toEqual([...ask, 'SKILL, IN FULL'])
    // Everything comes back but your own words. A summary stands in for those.
    expect(compacted).toEqual(skill.map((layer) => (layer === 'YOUR MESSAGE' ? 'SUMMARY' : layer)))
  })

  it.each(MOMENTS)('agrees with the chart under it about what loads at %s', (moment) => {
    render(<PlateII />)
    pick(moment)
    const column = MOMENTS.indexOf(moment)
    // A skill can come back both ways at once. Its track shows the fuller one.
    const arrivals = new Map<string, string>()
    for (const { layer, mark, arrives } of inTheWindow()) {
      if (arrives && arrivals.get(ROWS[layer]) !== 'full') arrivals.set(ROWS[layer], mark)
    }
    const charted = screen
      .getAllByRole('heading', { level: 4 })
      .map(({ textContent }): [string, string] => {
        const name = textContent ?? ''
        return [name, marks(name)[column]]
      })
      .filter(([, mark]) => mark !== '-')
    expect(Object.fromEntries(arrivals)).toEqual(Object.fromEntries(charted))

    // The chart points to the moment that is picked, on every track.
    for (const track of document.querySelectorAll('li [aria-hidden="true"].grid-cols-4')) {
      const tinted = Array.from(track.children).map((cell) => cell.className.includes('bg-gold/'))
      expect(tinted).toEqual(MOMENTS.map((_, i) => i === column))
    }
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
