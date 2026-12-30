import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { AtlasNavProvider } from '@/app/AtlasNav'
import { PlateXI } from '@/plates/PlateXI'

const PAGES = 48
const CHOICES = [
  ['NONE', 0],
  ['ONE', 1],
  ['THREE', 3],
] as const

const go = vi.fn()

const pick = (name: string) => fireEvent.click(screen.getByRole('radio', { name }))
const station = (id: string) => {
  const found = document.querySelector<HTMLElement>(`[data-station="${id}"]`)
  if (!found) throw new Error(`No station ${id}`)
  return found
}
const ships = (within: Element) => Array.from(within.querySelectorAll('[class*="clip-path"]'))
const isAlarm = (ship: Element) => ship.classList.contains('bg-gold')

/** The findings of one kind: their pages, whether each was kept, and how its checkers voted. */
function findings(kind: 'REAL HOLES' | 'FALSE ALARMS') {
  const list = within(station('check')).getByText(kind).nextElementSibling as HTMLElement
  return within(list)
    .getAllByRole('listitem')
    .map((item) => ({
      page: item.textContent ?? '',
      kept: within(item).getByRole('img').getAttribute('aria-label') === 'kept',
      struck: item.querySelector('.line-through') !== null,
      votes: ships(item).map(isAlarm),
    }))
}

/** What the script holds after each of its lines, such as "48 PAGES". */
const held = () =>
  Array.from(station('script').querySelectorAll('li')).map((line) => line.lastChild?.textContent)
const tokens = (label: RegExp) =>
  Number(screen.getByText(label).nextElementSibling?.textContent?.replaceAll(',', ''))
const legs = () =>
  Array.from(document.querySelectorAll<SVGPathElement>('path[data-from]')).map((path) => ({
    leg: `${path.dataset.from} ${path.dataset.to}`,
    idle: path.classList.contains('stroke-ink-dim'),
  }))

describe('PlateXI — The Fleet', () => {
  beforeEach(() => {
    go.mockClear()
    render(
      <AtlasNavProvider value={{ active: 'plate-xi', go }}>
        <PlateXI />
      </AtlasNavProvider>,
    )
  })

  it('renders the title row and lede', () => {
    expect(screen.getByText('PLATE XI')).toBeInTheDocument()
    expect(screen.getByText('The Fleet')).toBeInTheDocument()
    expect(screen.getByText('SUBJECT · ORCHESTRATION')).toBeInTheDocument()
    expect(screen.getByText(/the script sends out the fleet/)).toBeInTheDocument()
  })

  it('draws a ship for every agent it says it sends', () => {
    const search = station('search')
    // Two more ships are the key to the colors.
    const [fleet] = Array.from(search.querySelectorAll('[aria-hidden]'))
    expect(ships(fleet)).toHaveLength(PAGES)
    expect(search).toHaveTextContent(`LINE 2 SENDS ${PAGES} AGENTS`)

    const flagged = ships(fleet).filter(isAlarm).length
    expect(flagged).toBe(findings('REAL HOLES').length + findings('FALSE ALARMS').length)
    expect(search).toHaveTextContent(`${flagged} come back with a finding`)

    expect(ships(station('check'))).toHaveLength(42)
    expect(station('check')).toHaveTextContent('LINE 3 SENDS 42 MORE')
  })

  it.each(CHOICES)(
    'with %s checking, strikes out what most of them voted down',
    (name, checkers) => {
      pick(name)
      for (const { kept, struck, votes } of [
        ...findings('REAL HOLES'),
        ...findings('FALSE ALARMS'),
      ]) {
        expect(votes).toHaveLength(checkers)
        expect(kept).toBe(votes.filter(Boolean).length * 2 >= checkers)
        expect(struck).toBe(!kept)
      }
    },
  )

  it.each(CHOICES)('with %s checking, reports what was kept, and adds up', (name, checkers) => {
    pick(name)
    const real = findings('REAL HOLES').filter(({ kept }) => kept).length
    const wrong = findings('FALSE ALARMS').filter(({ kept }) => kept).length
    const kept = real + wrong
    expect(station('report')).toHaveTextContent(`${kept} pages to fix`)
    expect(station('report')).toHaveTextContent(`${real} are real. ${wrong} `)
    expect(held()).toEqual([`${PAGES} PAGES`, '14 FINDINGS', `${kept} KEPT`, '1 REPORT'])

    // One agent lists the pages, and one writes the report.
    const agents = PAGES + 14 * checkers + 2
    expect(tokens(new RegExp(`^Used by all ${agents} agents$`))).toBe(agents * 15_000)
    expect(tokens(/^Handed to the script$/)).toBeLessThan(agents * 1000)
    expect(tokens(/^In the model’s window$/)).toBeLessThan(3000)
  })

  it('says what the checkers got right and wrong, in the numbers it draws', () => {
    const said = () => screen.getByRole('status').textContent
    const wronglyStruck = () =>
      findings('REAL HOLES').flatMap(({ page, kept }) => (kept ? [] : [page]))
    const letThrough = () => findings('FALSE ALARMS').filter(({ kept }) => kept).length

    expect(said()).toMatch(/Every real hole stays in, and one false alarm still gets through/)
    expect(wronglyStruck()).toEqual([])
    expect(letThrough()).toBe(1)

    pick('ONE')
    expect(said()).toMatch(/Six false alarms are struck out, and so is a real hole: \/exports/)
    expect(wronglyStruck()).toEqual(['/exports'])
    expect(letThrough()).toBe(9 - 6)

    pick('NONE')
    expect(said()).toMatch(/All 14 reach the report, and 9 of them are public on purpose/)
    expect(letThrough()).toBe(9)
  })

  it('sends a light round what was picked, and none before that', () => {
    const lights = () =>
      Array.from(document.querySelectorAll<SVGPathElement>('.lap path')).map((light) =>
        light.style.getPropertyValue('--leg'),
      )
    expect(lights()).toEqual([])
    pick('ONE')
    expect(lights()).toEqual(['0', '1', '2', '3', '4', '5'])

    // With nobody to check, the way to the checkers is drawn but not taken.
    pick('NONE')
    expect(legs().flatMap(({ leg, idle }) => (idle ? [leg] : []))).toEqual([
      'script check',
      'check script',
    ])
    expect(lights()).toEqual(['0', '1', '2', '3'])
  })

  it('compares four holders of the plan by the same four questions', () => {
    const names = ['Subagents', 'A skill', 'An agent team', 'A script']
    for (const name of names) {
      const holder = screen.getByRole('heading', { level: 4, name }).parentElement
      const terms = Array.from(holder?.querySelectorAll('dt') ?? []).map((dt) => dt.textContent)
      expect(terms).toEqual(['DECIDES', 'RESULTS', 'SIZE', 'REUSE'])
    }
    fireEvent.click(screen.getByRole('link', { name: 'A skill' }))
    expect(go).toHaveBeenCalledWith('plate-x')
  })

  it('has the script answer each way a long run goes wrong', () => {
    for (const fault of ['IT STOPS EARLY', 'IT TRUSTS ITSELF', 'IT DRIFTS']) {
      const column = screen.getByRole('heading', { level: 4, name: fault }).parentElement
      expect(column?.querySelectorAll('p')).toHaveLength(2)
    }
  })

  it('keeps the published figures apart from the made-up ones', () => {
    const terms = Array.from(document.querySelectorAll('.sounding dt')).map((dt) => dt.textContent)
    expect(terms).toEqual(['TRIAL', 'EACH FILE', 'AT ONCE', 'COST', 'AFTER'])
    expect(
      screen.getByText(/^The 48 pages, .* are made up\. .*Bun’s figures come from/),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Rewriting Bun in Rust' })).toHaveAttribute(
      'href',
      'https://bun.com/blog/bun-in-rust',
    )
  })
})
