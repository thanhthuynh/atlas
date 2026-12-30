import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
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

const pick = (reader: string) => fireEvent.click(screen.getByRole('radio', { name: reader }))
const card = (container: HTMLElement, key: string) =>
  container.querySelector(`[data-station="${key}"]`) as HTMLElement

/** The lead's own sentence about its window. The other reading only holds its room. */
const takesIn = (container: HTMLElement) => {
  const sentences = Array.from(card(container, 'lead').querySelectorAll('span')).filter(
    (el) => /^Its 200K window/.test(el.textContent ?? '') && !el.closest('.invisible'),
  )
  // The outer grid holds both sentences; the last match is the one shown.
  return sentences.at(-1)?.textContent
}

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
      const scout = within(card(container, key))
      return [
        scout.getByRole('heading').textContent,
        ...scout.getAllByRole('definition').map((el) => el.textContent),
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
    const widths = () =>
      ['A', 'B', 'C'].flatMap((key) =>
        Array.from(
          card(container, key).querySelectorAll<HTMLElement>('dd span[style*="width"]'),
        ).map((el) => parseFloat(el.style.width)),
      )
    const share = (tokens: number) => expect.closeTo((tokens / 52_000) * 100, 3)
    expect(widths()).toEqual([38_000, 1_100, 52_000, 1_400, 26_000, 900].map(share))

    // Read by the lead, a trail stays in its window whole.
    pick('THE LEAD')
    expect(widths()).toEqual([38_000, 38_000, 52_000, 52_000, 26_000, 26_000].map(share))
  })

  it('adds up what reaches the lead, whoever reads', () => {
    const { container } = render(<PlateVI />)
    const lead = card(container, 'lead')
    const filled = () => within(lead).getByRole('definition')
    expect(takesIn(container)).toBe('Its 200K window takes in 3,400 tokens, not 116,000.')
    expect(filled()).toHaveTextContent('2%')

    pick('THE LEAD')
    expect(takesIn(container)).toBe('Its 200K window takes in 116,000 tokens, not 3,400.')
    expect(filled()).toHaveTextContent('58%')
    expect(filled().querySelector<HTMLElement>('[style]')?.style.width).toBe('58%')
  })

  it('gives every trail to the lead when it does the reading', () => {
    const { container } = render(<PlateVI />)
    const walkers = () =>
      ['A', 'B', 'C'].map((key) => card(container, key).firstElementChild?.textContent)
    expect(walkers()).toEqual([
      'SUBAGENT Afresh window',
      'SUBAGENT Bfresh window',
      'SUBAGENT Cfresh window',
    ])
    pick('THE LEAD')
    expect(walkers()).toEqual(Array(3).fill('THE LEADsame window'))
    expect(screen.getByRole('status')).toHaveTextContent('one after another')
  })

  it('walks three trails at once with scouts, and one at a time without', () => {
    const { container } = render(<PlateVI />)
    const beats = () =>
      Array.from(container.querySelectorAll<SVGPathElement>('.lap path')).map((light) =>
        light.style.getPropertyValue('--leg'),
      )
    expect(beats()).toEqual([])
    pick('THE LEAD')
    expect(beats()).toEqual(['0', '1', '2', '3', '4', '5'])
    pick('THREE SCOUTS')
    expect(beats()).toEqual(['0', '1', '0', '1', '0', '1'])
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
