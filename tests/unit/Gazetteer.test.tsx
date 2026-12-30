import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { AtlasNavProvider } from '@/app/AtlasNav'
import { GazetteerPlate } from '@/plates/Gazetteer'
import { GAZETTEER } from '@/plates/gazetteer.data'
import { GLOSSARY_SOURCES } from '@/plates/sources.data'

const ENTRIES = GAZETTEER.flatMap(({ entries }) => entries)

function renderGazetteer(go = vi.fn()) {
  render(
    <AtlasNavProvider value={{ active: 'gazetteer', go }}>
      <GazetteerPlate />
    </AtlasNavProvider>,
  )
  return go
}

const search = (text: string) =>
  fireEvent.change(screen.getByRole('searchbox', { name: 'SEARCH' }), { target: { value: text } })
const pick = (label: string) => fireEvent.click(screen.getByRole('radio', { name: label }))
const terms = () =>
  screen.queryAllByRole('listitem').map((item) => item.querySelector('span')?.textContent)

describe('the gazetteer’s entries', () => {
  it('names each term once, in alphabetical order inside its group', () => {
    const names = ENTRIES.map(({ term }) => term.toLowerCase())
    expect(new Set(names).size).toBe(names.length)
    for (const { entries } of GAZETTEER) {
      const group = entries.map(({ term }) => term)
      expect(group).toEqual([...group].sort((a, b) => a.localeCompare(b, 'en')))
    }
  })

  it('has a term for every page in the glossary sources', () => {
    const used = new Set(ENTRIES.flatMap((entry) => ('source' in entry ? [entry.source] : [])))
    expect([...used].sort()).toEqual(Object.keys(GLOSSARY_SOURCES).sort())
  })
})

describe('GazetteerPlate — appendix of terms', () => {
  it('shows every term under its group, each with one link to a plate or a source', () => {
    renderGazetteer()
    expect(screen.getByText('Gazetteer of Terms')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent(`${ENTRIES.length} TERMS`)
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(
      GAZETTEER.map(({ label }) => label),
    )

    const links = screen.getAllByRole('link')
    expect(links).toHaveLength(ENTRIES.length)
    links.forEach((link, index) => {
      const entry = ENTRIES[index]
      if (!entry) throw new Error('more links than terms')
      expect(within(link).getByText(entry.term)).toBeInTheDocument()
      expect(within(link).getByText(entry.definition)).toBeInTheDocument()
      if ('plate' in entry) {
        expect(link).toHaveAttribute('href', `#/${entry.plate}`)
        expect(link).toHaveAttribute('data-route', entry.plate)
      } else {
        expect(link).toHaveAttribute('href', GLOSSARY_SOURCES[entry.source].url)
      }
    })
  })

  it('says where each link goes: the plate’s number, or who wrote the page', () => {
    renderGazetteer()
    const place = (term: string) =>
      screen.getByText(term, { selector: 'li span' }).nextElementSibling?.textContent
    expect(place('Subagent')).toBe('PL. VI')
    expect(place('Top-p')).toBe('PL. IV·D')
    expect(place('Reranking')).toBe('ANTHROPIC, 2024')
    expect(place('MCP')).toBe('PL. IX')
    expect(place('Checkpoint')).toBe('CLAUDE CODE DOCS')
  })

  it('goes to a term’s plate through the shared action', () => {
    const go = renderGazetteer()
    fireEvent.click(screen.getByText('Harness', { selector: 'li span' }))
    expect(go).toHaveBeenCalledWith('plate-v')
  })

  it('carries its review date', () => {
    renderGazetteer()
    expect(screen.getByText(/^REVIEWED/)).toHaveTextContent('REVIEWED 29 DEC 2026')
  })
})

describe('searching the gazetteer', () => {
  it.each([
    ['RAG', ['Retrieval (RAG)']],
    ['hooks', ['Hook', 'Plugin']],
    ['cache', ['Prompt caching']],
    ['top p', ['Top-p']],
    ['engineering loop', ['Loop engineering']],
    ['agents.md', ['AGENTS.md']],
  ])('finds %j', (text, found) => {
    renderGazetteer()
    search(text)
    expect(terms()).toEqual(found)
    expect(screen.getByRole('status')).toHaveTextContent(
      `${found.length} OF ${ENTRIES.length} TERMS`,
    )
  })

  it('shows one group at a time, and searches inside it', () => {
    renderGazetteer()
    pick('WORKFLOWS')
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(1)
    expect(terms()).toContain('Routing')
    search('lead')
    expect(terms()).toEqual(['Orchestrator-workers'])
    pick('ALL')
    expect(terms()).toEqual(['Agent team', 'Orchestrator-workers'])
  })

  it('offers the way back when nothing matches', () => {
    renderGazetteer()
    search('zeppelin')
    expect(terms()).toEqual([])
    expect(screen.getByText('No term matches “zeppelin”.')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Clear the search' }))
    expect(screen.getByRole('searchbox')).toHaveValue('')
    expect(terms()).toHaveLength(ENTRIES.length)
    expect(screen.getByRole('status')).toHaveFocus()
  })

  it('looks past the chosen group when the match is elsewhere', () => {
    renderGazetteer()
    pick('AGENTS')
    search('mcp')
    expect(
      screen.getByText('Nothing under AGENTS matches “mcp”, but other terms do.'),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Search all the terms' }))
    expect(screen.getByRole('radio', { name: 'ALL' })).toBeChecked()
    expect(terms()).toEqual(['MCP', 'Plugin'])
  })
})
