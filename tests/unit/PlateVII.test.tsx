import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { AtlasNavProvider } from '@/app/AtlasNav'
import { PlateVII } from '@/plates/PlateVII'

function renderPlate(go = vi.fn()) {
  const { container } = render(
    <AtlasNavProvider value={{ active: 'plate-vii', go }}>
      <PlateVII />
    </AtlasNavProvider>,
  )
  return { container, go }
}

const turnTo = (session: number) =>
  fireEvent.change(screen.getByRole('slider', { name: 'Session' }), {
    target: { value: String(session) },
  })

const station = (container: HTMLElement, id: string) =>
  container.querySelector(`[data-station="${id}"]`) as HTMLElement

/** What a card says for the session on the dial; the other sessions only hold its room. */
const says = (container: HTMLElement, id: string) =>
  station(container, id).querySelector('p:not(.invisible)')?.textContent

/** The notes a reader can see, oldest first. */
const notes = () =>
  within(screen.getByText('THE NOTES').parentElement as HTMLElement)
    .getAllByRole('listitem')
    .map((line) => line.lastChild?.textContent)

const listed = () =>
  within(screen.getByText('THE LIST').parentElement as HTMLElement)
    .getAllByRole('listitem')
    .map((item) => item.textContent)

const SESSIONS = [1, 2, 3, 4, 5]

describe('PlateVII — The Circuit', () => {
  it('renders the title row and lede', () => {
    renderPlate()
    expect(screen.getByText('PLATE VII')).toBeInTheDocument()
    expect(screen.getByText('The Circuit')).toBeInTheDocument()
    expect(screen.getByText('SUBJECT · LOOPS')).toBeInTheDocument()
    expect(screen.getByText(/Some jobs outlast one context window/)).toBeInTheDocument()
  })

  it('draws one circuit that goes from session to session by way of the disk', () => {
    const { container } = renderPlate()
    const routes = Array.from(container.querySelectorAll('path[data-from]')).map(
      (el) => `${el.getAttribute('data-from')} to ${el.getAttribute('data-to')}`,
    )
    expect(routes).toEqual([
      'disk to read',
      'read to pick',
      'pick to work',
      'work to check',
      'check to write',
      'write to disk',
    ])
    const freshWindow = screen.getByText(/A FRESH WINDOW/).parentElement
    expect(freshWindow).toContainElement(station(container, 'write'))
    expect(freshWindow).not.toContainElement(station(container, 'disk'))
  })

  it('opens on the session whose check fails, and says so in words', () => {
    const { container } = renderPlate()
    expect(screen.getByText(/SESSION 3, A FRESH WINDOW/)).toBeInTheDocument()
    expect(says(container, 'check')).toBe('Merges two Anas. One phone number is gone.')
    expect(within(station(container, 'check')).getByText('FAILS')).toBeInTheDocument()
    expect(screen.getByRole('slider')).toHaveAttribute(
      'aria-valuetext',
      'Session 3 of 5: merge duplicates. The check fails.',
    )
  })

  it('starts each session from exactly what the one before it wrote down', () => {
    const { container } = renderPlate()
    turnTo(1)
    expect(says(container, 'read')).toBe('No notes yet. Four things on the list.')
    for (const session of SESSIONS.slice(1)) {
      turnTo(session - 1)
      const written = says(container, 'write')
      expect(notes().at(-1)).toBe(written)
      turnTo(session)
      expect(says(container, 'read')).toBe(written)
    }
  })

  it('keeps a line of notes for every session so far, and none from the future', () => {
    renderPlate()
    for (const session of SESSIONS) {
      turnTo(session)
      expect(notes()).toHaveLength(session)
    }
  })

  it('ticks a feature off only once its check passes, and picks a failed one again', () => {
    const { container } = renderPlate()
    const counts = SESSIONS.map((session) => {
      turnTo(session)
      return listed().filter((item) => item?.endsWith('WORKS')).length
    })
    expect(counts).toEqual([1, 2, 2, 3, 4])

    turnTo(3)
    expect(listed()).toContain('Merge duplicatesNOT YET')
    turnTo(4)
    expect(says(container, 'pick')).toBe('Merge duplicates, again.')
    expect(listed()).toContain('Merge duplicatesWORKS')
  })

  it('stops the loop when the list is done, and not before', () => {
    renderPlate()
    for (const session of [1, 2, 3, 4]) {
      turnTo(session)
      expect(screen.getByText(/So another session starts\./)).toBeInTheDocument()
    }
    turnTo(5)
    expect(screen.getByText('4 OF 4 DONE')).toBeInTheDocument()
    expect(screen.getByText(/So the loop stops\./)).toBeInTheDocument()
  })

  it('sends a light round the circuit when the reader turns the dial, and only then', () => {
    const { container } = renderPlate()
    expect(container.querySelector('.lap')).not.toBeInTheDocument()
    turnTo(4)
    expect(container.querySelectorAll('.lap path')).toHaveLength(6)
  })

  it('says what starts a lap and what stops the loop', () => {
    renderPlate()
    const terms = (caption: string) =>
      within(screen.getByText(caption).parentElement as HTMLElement)
        .getAllByRole('term')
        .map((el) => el.textContent)
    expect(terms('WHAT STARTS THE NEXT LAP')).toEqual(['You', 'A goal', 'A clock', 'An event'])
    expect(terms('WHAT STOPS THE LOOP')).toEqual([
      'The goal is met',
      'A limit runs out',
      'It is stuck',
    ])
  })

  it('leads back to the plates that chart the smaller loops', () => {
    const { go } = renderPlate()
    fireEvent.click(screen.getByRole('link', { name: 'Plate IV' }))
    fireEvent.click(screen.getByRole('link', { name: 'Plate V' }))
    expect(go.mock.calls).toEqual([['plate-iv'], ['plate-v']])
  })

  it('says in the sounding which figures are made up', () => {
    renderPlate()
    expect(screen.getByText(/its 200 people are made up/)).toBeInTheDocument()
    expect(screen.getByText('A goal you can check')).toBeInTheDocument()
    expect(screen.getByText('Start fresh, or keep going')).toBeInTheDocument()
  })
})
