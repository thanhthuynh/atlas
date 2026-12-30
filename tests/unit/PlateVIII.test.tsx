import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { AtlasNavProvider } from '@/app/AtlasNav'
import { PlateVIII } from '@/plates/PlateVIII'

const NAMES = [
  'Prompt chaining',
  'Routing',
  'Parallelization',
  'Orchestrator-workers',
  'Evaluator-optimizer',
]

function renderPlate(go = vi.fn()) {
  const { container } = render(
    <AtlasNavProvider value={{ active: 'plate-viii', go }}>
      <PlateVIII />
    </AtlasNavProvider>,
  )
  return { container, go }
}

const radio = (name: string) => screen.getByRole('radio', { name: new RegExp(`^${name}`) })

/** Pick a crossing and return the one drawing, with its notes, that a reader now sees. */
function cross(container: HTMLElement, name: string): HTMLElement {
  fireEvent.click(radio(name))
  return shown(container)
}

function shown(container: HTMLElement): HTMLElement {
  const crossings = Array.from(container.querySelectorAll<HTMLElement>('.row-span-2')).filter(
    (el) => el.querySelector('[data-station="english"]'),
  )
  expect(crossings).toHaveLength(NAMES.length)
  const visible = crossings.filter((el) => !el.classList.contains('invisible'))
  expect(visible).toHaveLength(1)
  return visible[0]
}

interface Drawn {
  from: string
  to: string
  idle: boolean
  /** When the light runs along it. */
  beats: string[]
}

function routes(crossing: HTMLElement): Drawn[] {
  const paths = Array.from(crossing.querySelectorAll<SVGPathElement>('path[data-from]'))
  const lights = Array.from(crossing.querySelectorAll<SVGPathElement>('.lap path'))
  let next = 0
  return paths.map((path) => {
    const idle = path.classList.contains('stroke-ink-dim')
    const { from = '', to = '' } = path.dataset
    // Lights are drawn route by route; only the pair that trade drafts light twice.
    const count = idle ? 0 : from === 'write' ? 2 : 1
    const beats = lights
      .slice(next, (next += count))
      .map((light) => light.style.getPropertyValue('--leg'))
    return { from, to, idle, beats }
  })
}

describe('PlateVIII — The Five Crossings', () => {
  it('renders the title row and lede', () => {
    renderPlate()
    expect(screen.getByText('PLATE VIII')).toBeInTheDocument()
    expect(screen.getByText('The Five Crossings')).toBeInTheDocument()
    expect(screen.getByText('SUBJECT · WORKFLOWS')).toBeInTheDocument()
    expect(screen.getByText(/Five shapes come up again and again/)).toBeInTheDocument()
  })

  it('offers the five patterns, each with when it fits, and starts on the first', () => {
    renderPlate()
    const group = screen.getByRole('radiogroup', { name: 'Pick a crossing' })
    const radios = within(group).getAllByRole('radio')
    expect(radios).toHaveLength(NAMES.length)
    NAMES.forEach((name, i) => expect(radio(name)).toBe(radios[i]))
    for (const label of group.querySelectorAll('label')) expect(label).toHaveTextContent(/When /)
    expect(radio('Prompt chaining')).toBeChecked()
  })

  it.each(NAMES)('%s gets the guide from one shore to the other', (name) => {
    const { container } = renderPlate()
    const crossing = cross(container, name)
    const legs = routes(crossing).filter(({ idle }) => !idle)

    const reached = new Set(['english'])
    for (let round = 0; round < legs.length; round++) {
      for (const { from, to } of legs) if (reached.has(from)) reached.add(to)
    }
    expect(reached).toContain('french')
    // Every stop is on the way, and every route starts and ends at one of them.
    const stops = Array.from(crossing.querySelectorAll<HTMLElement>('[data-station]'))
    const ids = stops.map((stop) => stop.dataset.station)
    for (const { from, to } of routes(crossing)) {
      expect(ids).toContain(from)
      expect(ids).toContain(to)
    }
  })

  it.each(NAMES)('%s says how many model calls its drawing makes', (name) => {
    const { container } = renderPlate()
    const crossing = cross(container, name)
    const taken = new Set(
      routes(crossing).flatMap(({ from, to, idle }) => (idle ? [] : [from, to])),
    )
    const calls = Array.from(crossing.querySelectorAll<HTMLElement>('[data-station]')).filter(
      (stop) => taken.has(stop.dataset.station ?? '') && stop.textContent?.startsWith('MODEL'),
    )
    expect(within(crossing).getByText(/^\d calls/)).toHaveTextContent(
      new RegExp(`^${calls.length} calls`),
    )
  })

  it('sends a light over the crossing that was picked, and none before that', () => {
    const { container } = renderPlate()
    expect(container.querySelector('.lap')).toBeNull()
    const crossing = cross(container, 'Prompt chaining')
    // Already picked, so nothing changed and nothing moves.
    expect(crossing.querySelector('.lap')).toBeNull()

    const routing = cross(container, 'Routing')
    expect(container.querySelectorAll('.lap')).toHaveLength(1)
    expect(routing.querySelector('.lap')).not.toBeNull()
  })

  it('lights calls in turn, side by side, or back and forth, as they really run', () => {
    const { container } = renderPlate()
    const beats = (name: string) =>
      routes(cross(container, name)).map(({ from, to, beats }) => [from, to, beats.join()])

    expect(beats('Routing')).toEqual([
      ['english', 'sort', '0'],
      ['sort', 'safety', ''],
      ['sort', 'tables', '1'],
      ['sort', 'stories', ''],
      ['safety', 'french', ''],
      ['tables', 'french', '2'],
      ['stories', 'french', ''],
    ])
    expect(beats('Parallelization')).toEqual([
      ['english', 'split', '0'],
      ['split', 'part-1', '1'],
      ['split', 'part-2', '1'],
      ['split', 'part-3', '1'],
      ['part-1', 'join', '2'],
      ['part-2', 'join', '2'],
      ['part-3', 'join', '2'],
      ['join', 'french', '3'],
    ])
    expect(beats('Evaluator-optimizer')).toEqual([
      ['english', 'write', '0'],
      ['write', 'review', '1,3'],
      ['review', 'write', '2'],
      ['review', 'french', '4'],
    ])
  })

  it('sends jobs without a chart to the agents’ plate', () => {
    const { go } = renderPlate()
    fireEvent.click(screen.getByRole('link', { name: 'Plate V' }))
    expect(go).toHaveBeenCalledWith('plate-v')
  })

  it('works its example out: the check catches the figure that went missing', () => {
    const { container } = renderPlate()
    const said = (step: string) =>
      Array.from(container.querySelectorAll('.sounding dt'))
        .filter((term) => term.textContent === step)
        .map((term) => term.nextElementSibling?.textContent ?? '')
    const figures = (text: string) =>
      (text.match(/\d+(?:[.,:]\d+)?/g) ?? []).map((figure) => figure.replace(',', '.')).sort()

    const [page] = said('THE PAGE').map(figures)
    const [first, second] = said('TRANSLATE').map(figures)
    expect(page).toHaveLength(3)
    expect(page.filter((figure) => !first.includes(figure))).toEqual(['18:35'])
    expect(second).toEqual(page)
    expect(said('SMOOTH').map(figures)).toEqual([page])
  })
})
