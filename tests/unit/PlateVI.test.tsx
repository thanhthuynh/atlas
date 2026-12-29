import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { PlateVI } from '@/plates/PlateVI'

/** The plate's three drawings, in order: the party, then the two plan holders. */
function drawing(container: HTMLElement, index: number) {
  const frames = Array.from(container.querySelectorAll<HTMLElement>('.isolate'))
  const frame = frames[index]
  if (!frame) throw new Error(`no drawing ${index}`)
  return frame
}

const routes = (frame: HTMLElement, color: 'gold' | 'blue') =>
  Array.from(frame.querySelectorAll(`path[data-from].stroke-${color}`)).map(
    (el) => `${el.getAttribute('data-from')} to ${el.getAttribute('data-to')}`,
  )

describe('PlateVI — The Scouting Party', () => {
  it('renders the title row and lede', () => {
    render(<PlateVI />)
    expect(screen.getByText('PLATE VI')).toBeInTheDocument()
    expect(screen.getByText('The Scouting Party')).toBeInTheDocument()
    expect(screen.getByText('SUBJECT · SUBAGENTS')).toBeInTheDocument()
    expect(screen.getByText(/A lead agent can send subagents/)).toBeInTheDocument()
  })

  it('sends dashed gold orders to every scout and brings solid blue findings home', () => {
    const { container } = render(<PlateVI />)
    const party = drawing(container, 0)
    expect(routes(party, 'gold')).toEqual(['lead to A', 'lead to B', 'lead to C'])
    expect(routes(party, 'blue')).toEqual(['A to lead', 'B to lead', 'C to lead'])
    for (const el of party.querySelectorAll('path[data-to="lead"]')) {
      expect(el).not.toHaveAttribute('stroke-dasharray')
    }
  })

  it('gives each scout a job, a finding, and what it read against what it returned', () => {
    const { container } = render(<PlateVI />)
    const cards = ['A', 'B', 'C'].map((key) => {
      const card = within(container.querySelector(`[data-station="${key}"]`) as HTMLElement)
      return [
        card.getByRole('heading').textContent,
        ...card.getAllByRole('definition').map((el) => el.textContent),
      ]
    })
    expect(cards).toEqual([
      ['Reads the release notes', '38,000', '1,100'],
      ['Searches our code', '52,000', '1,400'],
      ['Checks the open bug reports', '26,000', '900'],
    ])
  })

  it('draws every token bar on one scale', () => {
    const { container } = render(<PlateVI />)
    const widths = Array.from(
      drawing(container, 0).querySelectorAll<HTMLElement>('dd span[style*="width"]'),
    ).map((el) => parseFloat(el.style.width))
    const tokens = [38_000, 1_100, 52_000, 1_400, 26_000, 900]
    expect(widths).toHaveLength(tokens.length)
    widths.forEach((width, i) => expect(width).toBeCloseTo((tokens[i] / 52_000) * 100, 3))
  })

  it('adds up what reaches the lead', () => {
    const { container } = render(<PlateVI />)
    const lead = container.querySelector('[data-station="lead"]') as HTMLElement
    expect(lead).toHaveTextContent('Its window takes in 3,400 tokens, not 116,000.')
  })

  it('shows the published cost multiples', () => {
    render(<PlateVI />)
    expect(screen.getByText('1×')).toBeInTheDocument()
    expect(screen.getByText('about 4×')).toBeInTheDocument()
    expect(screen.getByText('about 15×')).toBeInTheDocument()
  })

  it('says when to send scouts and when not to', () => {
    render(<PlateVI />)
    for (const name of ['SEND SCOUTS WHEN', 'STAY TOGETHER WHEN']) {
      const heading = screen.getByRole('heading', { name })
      expect(within(heading.parentElement as HTMLElement).getAllByRole('listitem')).toHaveLength(3)
    }
  })

  it('puts the plan in the lead’s hands for subagents, and on a shared list for a team', () => {
    const { container } = render(<PlateVI />)
    const [party, team] = [drawing(container, 1), drawing(container, 2)]
    expect(party.querySelector('[data-station="plan"]')).toHaveTextContent('THE LEADTHE PLAN')
    expect(team.querySelector('[data-station="plan"]')).toHaveTextContent(
      'SHARED TASK LISTTHE PLAN',
    )
    // Scouts answer to the lead; teammates also talk to each other.
    expect(routes(party, 'blue')).toEqual(['a to plan', 'b to plan', 'c to plan'])
    expect(routes(team, 'blue')).toEqual(['a to b', 'b to a', 'b to c', 'c to b'])
  })
})
