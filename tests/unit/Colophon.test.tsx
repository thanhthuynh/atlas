import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { AtlasNavProvider } from '@/app/AtlasNav'
import { ColophonPlate } from '@/plates/Colophon'
import { SECTION_IDS } from '@/plates/plates.config'

function renderColophon(go = vi.fn()) {
  return {
    go,
    ...render(
      <AtlasNavProvider value={{ active: 'about', go }}>
        <ColophonPlate />
      </AtlasNavProvider>,
    ),
  }
}

/** Accessible name → expected hash href, one per IN THIS EDITION row. */
const EDITION_LINKS: ReadonlyArray<[string, string]> = [
  ['PL. I The Boundaries of Memory', '#/plate-i'],
  ['PL. II Standing Orders', '#/plate-ii'],
  ['PL. III Bearings from Afar', '#/plate-iii'],
  ['PL. IV The Inference Passage', '#/plate-iv'],
  ['PL. V The Self-Directed Survey', '#/plate-v'],
  ['PL. VI The Scouting Party', '#/plate-vi'],
  ['PL. VII The Circuit', '#/plate-vii'],
  ['PL. VIII The Five Crossings', '#/plate-viii'],
  ['PL. IX The Harbor', '#/plate-ix'],
  ['PL. X The Chandlery', '#/plate-x'],
  ['PL. XI The Fleet', '#/plate-xi'],
  ['PL. XII The Ship’s Log', '#/plate-xii'],
  ['APP. Gazetteer of Terms', '#/gazetteer'],
]

describe('ColophonPlate — about the Atlas', () => {
  it('renders the kicker, title, and premise verbatim', () => {
    renderColophon()
    expect(screen.getByText('CHART NO. 00 — THE COLOPHON')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'About the Atlas' })).toBeInTheDocument()
    expect(
      screen.getByText(/The Atlas treats a language model as territory — a place that can be/),
    ).toBeInTheDocument()
    expect(screen.getByText('THE PREMISE')).toBeInTheDocument()
    expect(
      screen.getByText(/Most explanations of language models reach for mathematics or metaphor/),
    ).toBeInTheDocument()
  })

  it('lists the five-row chart-reading legend', () => {
    renderColophon()
    expect(screen.getByText('HOW TO READ THESE CHARTS')).toBeInTheDocument()
    const rows: ReadonlyArray<[string, string]> = [
      ['◦ STATION', 'A single concept, fixed at a coordinate.'],
      ['— ROUTE', 'The path a process follows, stage to stage.'],
      ['● TERMINUS', 'Where a route ends, such as the model’s reply.'],
      ['DISTANCE', 'On Plate III, nearness means similarity.'],
      ['SOUNDING', 'Opens for a worked example, the trade-off and sources.'],
    ]
    for (const [symbol, gloss] of rows) {
      expect(screen.getByText(symbol)).toBeInTheDocument()
      expect(screen.getByText(gloss)).toBeInTheDocument()
    }
    expect(screen.getByText(/Figures are made up to show a pattern, unless/)).toBeInTheDocument()
  })

  it('renders the colophon card rows with their exact values', () => {
    renderColophon()
    expect(screen.getByText('COLOPHON')).toBeInTheDocument()
    for (const label of [
      'TYPEFACES',
      'PROJECTION',
      'VOLUMES',
      'SOUNDINGS',
      'EDITION',
      'CARTOGRAPHY',
    ]) {
      expect(screen.getByText(label)).toBeInTheDocument()
    }
    expect(
      screen.getByText(
        (_, element) =>
          element?.tagName === 'SPAN' &&
          element.textContent === 'Fraunces · HankenSpline Sans Mono',
      ),
    ).toBeInTheDocument()
    expect(screen.getByText('Transformer')).toBeInTheDocument()
    expect(
      screen.getByText(
        (_, element) =>
          element?.tagName === 'SPAN' &&
          element.textContent === 'I FoundationsII AgentsIII Workflows',
      ),
    ).toBeInTheDocument()
    expect(screen.getByText('Tokens')).toBeInTheDocument()
    expect(screen.getByText('First · MMXXVI')).toBeInTheDocument()
    expect(screen.getByText('The Atlas')).toBeInTheDocument()
  })

  it('indexes the edition with a clickable row for every plate and the appendix', () => {
    renderColophon()
    expect(screen.getByText('IN THIS EDITION')).toBeInTheDocument()
    expect(screen.getByText('VOLUME I · FOUNDATIONS')).toBeInTheDocument()
    expect(screen.getByText('VOLUME II · AGENTS')).toBeInTheDocument()
    expect(screen.getByText('VOLUME III · WORKFLOWS')).toBeInTheDocument()
    expect(screen.getByText('APPENDIX · REFERENCE')).toBeInTheDocument()
    const indexed = SECTION_IDS.filter((id) => !['home', 'plate-iv-detail', 'about'].includes(id))
    expect(screen.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual(
      indexed.map((id) => `#/${id}`),
    )
    for (const [name, href] of EDITION_LINKS) {
      expect(screen.getByRole('link', { name })).toHaveAttribute('href', href)
    }
  })

  it('navigates through the shared go action when an index row is clicked', () => {
    const { go } = renderColophon()
    fireEvent.click(screen.getByRole('link', { name: 'APP. Gazetteer of Terms' }))
    expect(go).toHaveBeenCalledWith('gazetteer')
  })

  it('renders the page footer verbatim', () => {
    renderColophon()
    expect(screen.getByText('A FIELD GUIDE TO LANGUAGE MODELS')).toBeInTheDocument()
    expect(screen.getByText('© THE ATLAS · MMXXVI')).toBeInTheDocument()
  })
})
