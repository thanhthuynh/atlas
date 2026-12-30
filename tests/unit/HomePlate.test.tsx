import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { CourseProvider } from '@/app/AtlasCourse'
import { AtlasNavProvider } from '@/app/AtlasNav'
import { NextStop } from '@/components/NextStop'
import { COURSES } from '@/plates/courses'
import { HomePlate } from '@/plates/HomePlate'
import { SECTION_IDS } from '@/plates/plates.config'

/** Home, with what a reader finds under each section below it. */
function renderHome(go = vi.fn()) {
  return {
    go,
    ...render(
      <AtlasNavProvider value={{ active: 'home', go }}>
        <CourseProvider>
          <HomePlate />
          {SECTION_IDS.map((id) => (
            <div key={id} data-testid={id}>
              <NextStop id={id} />
            </div>
          ))}
        </CourseProvider>
      </AtlasNavProvider>,
    ),
  }
}

const pick = (name: string) => fireEvent.click(screen.getByRole('radio', { name }))
const litLegs = (container: HTMLElement) => container.querySelectorAll('.trail-leg')

/** Accessible name → expected hash href, one for each port on the chart. */
const STATION_LINKS: ReadonlyArray<[string, string]> = [
  ['PLATE I Context Window', '#/plate-i'],
  ['PLATE II System Prompt', '#/plate-ii'],
  ['PLATE III Retrieval · RAG', '#/plate-iii'],
  ['PLATE IV The Pipeline', '#/plate-iv'],
  ['PLATE V Agents', '#/plate-v'],
  ['PLATE VI Subagents', '#/plate-vi'],
  ['PLATE VII Loops', '#/plate-vii'],
  ['PLATE VIII Workflow Patterns', '#/plate-viii'],
  ['PLATE IX Protocols', '#/plate-ix'],
  ['PLATE X Skills and Plugins', '#/plate-x'],
  ['PLATE XI Orchestration', '#/plate-xi'],
  ['PLATE XII Shipping a Change', '#/plate-xii'],
]

describe('HomePlate: the chart', () => {
  it('opens with the title, what it covers, and how far the atlas runs', () => {
    renderHome()
    expect(screen.getByText('CHART NO. 01 — THE TERRITORY · VOL. I–III')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 1, name: 'An atlas of language models' }),
    ).toBeInTheDocument()
    for (const stat of ['XII PLATES', 'III VOLUMES', 'SCALE 1:24,000']) {
      expect(screen.getByText(stat)).toBeInTheDocument()
    }
    expect(
      screen.getByText(
        'From the boundaries of a context window to agents that ship real work: the whole territory of a modern LLM, charted as one map.',
      ),
    ).toBeInTheDocument()
  })

  it('has a port for every plate, linking to it', () => {
    renderHome()
    const plates = SECTION_IDS.filter((id) => id.startsWith('plate-') && id !== 'plate-iv-detail')
    expect(
      screen.getAllByRole('link', { name: /^PLATE/ }).map((link) => link.getAttribute('href')),
    ).toEqual(plates.map((id) => `#/${id}`))
    for (const [name, href] of STATION_LINKS) {
      expect(screen.getByRole('link', { name })).toHaveAttribute('href', href)
    }
  })

  it('navigates through the shared go action when a port is clicked', () => {
    const { go } = renderHome()
    fireEvent.click(screen.getByRole('link', { name: 'PLATE V Agents' }))
    expect(go).toHaveBeenCalledWith('plate-v')
  })

  it('names the volumes and explains its marks', () => {
    renderHome()
    for (const text of [
      'Foundations',
      'Workflows',
      'VOLUME III',
      'PLATE',
      'THE ATLAS IN ORDER',
      'STOP ON YOUR ROUTE',
    ]) {
      expect(screen.getByText(text)).toBeInTheDocument()
    }
  })
})

describe('HomePlate: suggested routes', () => {
  it('starts with the whole atlas, and nothing under the plates', () => {
    const { container } = renderHome()
    expect(screen.getByRole('radio', { name: 'ALL PLATES' })).toBeChecked()
    expect(screen.getByRole('link', { name: 'Start at Plate I' })).toHaveAttribute(
      'href',
      '#/plate-i',
    )
    expect(litLegs(container)).toHaveLength(0)
    for (const id of SECTION_IDS) expect(screen.getByTestId(id)).toBeEmptyDOMElement()
  })

  it.each(COURSES)('$label lights its legs and numbers its stops', ({ label, note, stops }) => {
    const { container } = renderHome()
    pick(label)
    expect(litLegs(container)).toHaveLength(stops.length - 1)
    expect(screen.getByText(note)).toBeInTheDocument()

    const ports = screen.getAllByRole('link', { name: /PLATE/ })
    const numbered = ports.filter((port) => /^\d /.test(port.textContent ?? ''))
    expect(numbered.map((port) => port.getAttribute('href'))).toEqual(stops.map((id) => `#/${id}`))
    numbered.forEach((port, i) => expect(port).toHaveTextContent(new RegExp(`^${i + 1} PLATE`)))
  })

  it('leads from each stop to the next, and back to the chart', () => {
    const { go } = renderHome()
    pick('BUILDING AGENTS')
    expect(screen.getByRole('link', { name: 'Start at Plate V' })).toBeInTheDocument()

    const first = within(screen.getByTestId('plate-v'))
    expect(first.getByText('BUILDING AGENTS · STOP 1 OF 5')).toBeInTheDocument()
    fireEvent.click(first.getByRole('link', { name: 'Next stop: Plate VII, The Circuit' }))
    expect(go).toHaveBeenLastCalledWith('plate-vii')

    const last = within(screen.getByTestId('plate-xi'))
    expect(last.getByText('BUILDING AGENTS · STOP 5 OF 5')).toBeInTheDocument()
    fireEvent.click(last.getByRole('link', { name: 'Last stop. Back to the chart' }))
    expect(go).toHaveBeenLastCalledWith('home')

    for (const id of ['plate-vi', 'plate-x', 'gazetteer']) {
      expect(screen.getByTestId(id)).toBeEmptyDOMElement()
    }
  })

  it('goes back to the whole atlas', () => {
    const { container } = renderHome()
    pick('NEW TO AI')
    pick('ALL PLATES')
    expect(litLegs(container)).toHaveLength(0)
    expect(screen.getByTestId('plate-i')).toBeEmptyDOMElement()
  })
})
