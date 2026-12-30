import { beforeEach, describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { PlateX } from '@/plates/PlateX'

const ADD_ONS = ['Project file', 'MCP server', 'Subagent', 'Hook', 'Skill']

const theSwitch = (name: string) => screen.getByRole('switch', { name })
const flip = (...names: ReadonlyArray<string>) =>
  names.forEach((name) => fireEvent.click(theSwitch(name)))

/** What the gauge reads at each stop, as a screen reader hears it. */
const gauges = () => screen.getAllByRole('img').map((img) => img.getAttribute('aria-label') ?? '')
const levels = () => gauges().map((label) => Number(label.split(' ')[0].replace(',', '')))
const byTheEnd = () => screen.getByRole('status').textContent

const isShown = (element: Element) => !element.closest('.invisible')
/** The stops that say what happens without their add-on, by number. */
const goingWithout = () =>
  screen.getAllByText(/^Without it, /).flatMap((text, i) => (isShown(text) ? [ADD_ONS[i]] : []))

describe('PlateX — The Chandlery', () => {
  beforeEach(() => {
    render(<PlateX />)
  })

  it('renders the title row and lede', () => {
    expect(screen.getByText('PLATE X')).toBeInTheDocument()
    expect(screen.getByText('The Chandlery')).toBeInTheDocument()
    expect(screen.getByText('SUBJECT · EXTENSIONS')).toBeInTheDocument()
    expect(screen.getByText(/Each one reaches the model at a different moment/)).toBeInTheDocument()
  })

  it('opens with all five fitted, each at its own stop', () => {
    expect(screen.getAllByRole('switch').map((input) => input.getAttribute('aria-label'))).toEqual(
      ADD_ONS,
    )
    for (const name of ADD_ONS) expect(theSwitch(name)).toBeChecked()
    expect(theSwitch('Hook')).toHaveAccessibleDescription('Your own code, run on an event')
    expect(goingWithout()).toEqual([])

    const [session] = screen.getAllByRole('list')
    const stops = within(session).getAllByRole('heading', { level: 4 })
    expect(stops.map((stop) => stop.textContent)).toEqual([
      'THE SESSION STARTS',
      'READS THE REPORT',
      'FINDS THE CAUSE',
      'SAVES THE FIX',
      'WRITES IT UP',
    ])
  })

  it('adds up what each stop puts in the window, and a hook adds nothing', () => {
    expect(levels()).toEqual([2070, 3170, 3570, 3570, 4170])
    expect(byTheEnd()).toBe('4,170 TOKENS BY THE END')
    expect(screen.getByText('+0 TOKENS')).toBeInTheDocument()
  })

  it('brings the whole search into this window when the subagent is off', () => {
    expect(gauges()[2]).toBe(
      '3,570 tokens in the window so far, and 9,900 in a window of the subagent’s own',
    )
    expect(isShown(screen.getByText('IN ITS OWN WINDOW'))).toBe(true)

    flip('Subagent')
    expect(theSwitch('Subagent')).not.toBeChecked()
    expect(goingWithout()).toEqual(['Subagent'])
    expect(screen.getByText('+9,900 TOKENS')).toBeInTheDocument()
    expect(gauges()[2]).toBe('13,010 tokens in the window so far')
    expect(isShown(screen.getByText('IN ITS OWN WINDOW'))).toBe(false)
    expect(byTheEnd()).toBe('13,610 TOKENS BY THE END')
  })

  // The names and descriptions of an add-on leave the start of the session with it.
  it.each([
    ['Project file', [270, 1370, 1770, 1770, 2370]],
    ['MCP server', [1950, 2550, 2950, 2950, 3550]],
    ['Subagent', [2010, 3110, 13_010, 13_010, 13_610]],
    ['Hook', [2070, 3170, 3570, 3720, 4320]],
    ['Skill', [1980, 3080, 3480, 3480, 4080]],
  ])(
    'reads differently from its stop on without the %s, and the same again with it',
    (name, after) => {
      const before = levels()
      flip(name)
      expect(goingWithout()).toEqual([name])
      expect(levels()).toEqual(after)
      flip(name)
      expect(goingWithout()).toEqual([])
      expect(levels()).toEqual(before)
    },
  )

  it('starts with an empty window when nothing is fitted', () => {
    flip(...ADD_ONS)
    expect(goingWithout()).toEqual(ADD_ONS)
    expect(levels()).toEqual([0, 600, 10_500, 10_650, 11_250])
  })

  it('keeps every reading on the gauge, whatever is switched off', () => {
    const marks = ['5,000', '10,000', '15,000'].map((mark) => screen.getByText(mark))
    expect(marks).toHaveLength(3)
    // Each of the 32 settings, one switch at a time.
    for (let setting = 1; setting < 32; setting++) {
      const flipped = Math.log2(setting & -setting)
      flip(ADD_ONS[flipped])
      expect(Math.max(...levels())).toBeLessThan(15_000)
    }
  })

  it('draws each stop from where the last one ended, to scale', () => {
    flip('Subagent')
    const drawn = (name: string) =>
      screen.getAllByRole('img').map((img) => parseFloat(img.style.getPropertyValue(name)))
    const [before, adds, total] = ['--before', '--adds', '--total'].map(drawn)
    expect(before).toEqual([0, ...total.slice(0, -1)])
    levels().forEach((level, i) => {
      expect(total[i]).toBeCloseTo((level / 16_000) * 100)
      expect(before[i] + adds[i]).toBeCloseTo(total[i])
    })
  })

  it('packs four of the five into the plugin, and leaves the project file behind', () => {
    const crate = document.querySelector('[data-station="crate"]') as HTMLElement
    const inside = within(crate)
    for (const [name, path] of [
      ['MCP server', '.mcp.json'],
      ['Subagent', 'agents/scout.md'],
      ['Hook', 'hooks/hooks.json'],
      ['Skill', 'skills/release-notes/SKILL.md'],
    ]) {
      expect(inside.getByText(name)).toBeInTheDocument()
      expect(inside.getByText(path)).toBeInTheDocument()
    }
    expect(inside.queryByText('Project file')).toBeNull()
    expect(screen.getByText(/^The project file stays here\./)).toBeInTheDocument()

    const legs = Array.from(document.querySelectorAll<SVGPathElement>('path[data-from]'))
    expect(legs.map(({ dataset: { from, to } }) => `${from} to ${to}`)).toEqual([
      'project to crate',
      'crate to marketplace',
      'marketplace to second',
    ])
  })

  it('shows five servers cut by 85 percent, the published figure', () => {
    const bars = screen.getByText('Looked up when needed').closest('dl') as HTMLElement
    const lengths = Array.from(bars.querySelectorAll<HTMLElement>('[style]')).map((bar) =>
      parseFloat(bar.style.width),
    )
    expect(lengths[0]).toBe(100)
    expect(lengths[1]).toBeCloseTo(100 - 85)
  })

  it('marks every switch for analytics', () => {
    for (const name of ADD_ONS) {
      expect(theSwitch(name)).toHaveAttribute('data-umami-event', 'cta-plate-control')
      expect(theSwitch(name)).toHaveAttribute('data-umami-event-mode', name)
    }
  })
})
