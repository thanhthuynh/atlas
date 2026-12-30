import { beforeEach, describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { PlateIX } from '@/plates/PlateIX'

type Release = 'NOV 2025' | 'JULY 2026'

/** Both releases are on the page; the one not picked only holds its room. */
const shown = <T extends Element>(elements: ReadonlyArray<T>) =>
  elements.filter((element) => !element.closest('.invisible'))

const pick = (release: Release) => fireEvent.click(screen.getByRole('radio', { name: release }))
const steps = () => shown(screen.getAllByRole('radio', { name: /^\d\. / }))
const station = (id: string) => document.querySelector(`[data-station="${id}"]`) as HTMLElement

/** The chart with every step of a release taken in turn. */
function walk<T>(release: Release, look: () => T): T[] {
  pick(release)
  return steps().map((step) => {
    fireEvent.click(step)
    expect(step).toBeChecked()
    return look()
  })
}

/** Where the light ends, and how many legs it ran. */
function light() {
  const lit = Array.from(document.querySelectorAll<HTMLElement>('[aria-current="step"]'))
  expect(lit).toHaveLength(1)
  const legs = Array.from(document.querySelectorAll('.trail-leg'))
  // A leg that no route has would come out with nothing to draw.
  for (const leg of legs) expect(leg).toHaveAttribute('d')
  return `${lit[0].dataset.station} in ${legs.length}`
}

function routes(kind: 'open' | 'idle') {
  // The first diagram is the harbor; the two after it are MCP beside A2A.
  const chart = station('gateway').closest('.isolate') as HTMLElement
  return Array.from(chart.querySelectorAll<SVGPathElement>('path[data-from]'))
    .filter((path) => path.classList.contains('stroke-ink-dim') === (kind === 'idle'))
    .map(({ dataset: { from, to } }) => `${from} to ${to}`)
}

/** What is written in the panel under a heading. */
function names(heading: string) {
  const [title] = shown(screen.getAllByRole('heading', { name: heading }))
  return Array.from((title.parentElement as HTMLElement).querySelectorAll('dt')).map(
    (term) => term.textContent,
  )
}

const PAPERS = ['version', 'who is asking', 'what it can do']

describe('PlateIX — The Harbor', () => {
  beforeEach(() => {
    render(<PlateIX />)
  })

  it('renders the title row and lede', () => {
    expect(screen.getByText('PLATE IX')).toBeInTheDocument()
    expect(screen.getByText('The Harbor')).toBeInTheDocument()
    expect(screen.getByText('SUBJECT · PROTOCOLS')).toBeInTheDocument()
    expect(screen.getByText(/The Model Context Protocol, MCP, is a shared/)).toBeInTheDocument()
  })

  it('opens on the current release, at the first of its six steps', () => {
    expect(screen.getByRole('radio', { name: 'JULY 2026' })).toBeChecked()
    expect(steps()).toHaveLength(6)
    expect(steps()[0]).toBeChecked()
    expect(steps()[0]).toHaveAccessibleName('1. ASK')
    expect(steps()[0]).toHaveAccessibleDescription(/^The model writes a call/)
  })

  it('checks in before the model can ask, in the 2025 release', () => {
    expect(walk('NOV 2025', light)).toEqual([
      'copy-2 in 2',
      'client in 2',
      'client in 1',
      'gateway in 1',
      'tables in 2',
      'model in 4',
    ])
  })

  it('goes straight out, and to another copy the next time, in the 2026 release', () => {
    expect(walk('JULY 2026', light)).toEqual([
      'client in 1',
      'gateway in 1',
      'copy-3 in 1',
      'tables in 1',
      'model in 4',
      'copy-1 in 3',
    ])
  })

  it('closes the other two copies to a call that has a session', () => {
    expect(routes('idle')).toEqual([])
    expect(routes('open')).toContain('gateway to copy-1')

    pick('NOV 2025')
    expect(routes('idle')).toEqual([
      'gateway to copy-1',
      'copy-1 to tables',
      'gateway to copy-3',
      'copy-3 to tables',
    ])
    expect(routes('open')).toContain('gateway to copy-2')
  })

  it('files a session at one copy in 2025, from the second step on, and never in 2026', () => {
    const look = () => [
      ...['copy-1', 'copy-2', 'copy-3'].map((id) => station(id).querySelector('p')?.textContent),
      shown(Array.from(station('gateway').querySelectorAll('span span')))[0].textContent,
    ]
    const none = ['NO SESSION', 'NO SESSION', 'NO SESSION', 'Picks any copy']
    const filed = ['NO SESSION', 'SESSION 7f3a', 'NO SESSION', 'Must find copy 2']
    expect(walk('NOV 2025', look)).toEqual([none, filed, filed, filed, filed, filed])
    expect(walk('JULY 2026', look)).toEqual([none, none, none, none, none, none])
  })

  it('moves the three papers from the server’s memory onto the call', () => {
    pick('NOV 2025')
    expect(names('THE SERVER REMEMBERS')).toEqual(PAPERS)
    expect(names('THE CALL CARRIES')).toEqual([
      'MCP-Protocol-Version',
      'MCP-Session-Id',
      'tool',
      'inputs',
    ])

    pick('JULY 2026')
    expect(names('THE SERVER REMEMBERS')).toEqual([])
    expect(names('THE CALL CARRIES')).toEqual([
      'MCP-Protocol-Version',
      'Mcp-Method',
      'Mcp-Name',
      'tool',
      'inputs',
      ...PAPERS,
    ])
  })

  it('starts the trip again when the release changes', () => {
    fireEvent.click(steps()[3])
    pick('NOV 2025')
    expect(steps()[0]).toBeChecked()
    expect(light()).toBe('copy-2 in 2')
  })

  it('sets a tool beside another agent', () => {
    const facts = (name: string) => {
      const meeting = screen.getByRole('heading', { name }).parentElement as HTMLElement
      return within(meeting)
        .getAllByRole('term')
        .map((term) => term.textContent)
    }
    expect(facts('MCP, to a tool')).toEqual(['SHOWS', 'SEND', 'THEN', 'FITS'])
    expect(facts('A2A, to another agent')).toEqual(facts('MCP, to a tool'))
  })

  it('asks its question by ending one call and answering it in another', () => {
    const calls = Array.from(document.querySelectorAll('.sounding dt'))
      .map((term) => term.textContent ?? '')
      .filter((term) => term.startsWith('CALL'))
    expect(calls).toHaveLength(2)
    expect(new Set(calls).size).toBe(2)
  })
})
