import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { PlateV } from '@/plates/PlateV'

/** Radio buttons in the run log, in order. */
const steps = () => screen.getAllByRole('radio')

/** Text of whatever is lit on the drawing. */
const lit = (container: HTMLElement) =>
  Array.from(container.querySelectorAll('[aria-current="step"]')).map((el) =>
    el.getAttribute('data-station'),
  )

const routes = (container: HTMLElement) =>
  Array.from(container.querySelectorAll('path[data-from]')).map(
    (el) => `${el.getAttribute('data-from')} to ${el.getAttribute('data-to')}`,
  )

const trailLength = (container: HTMLElement) => container.querySelectorAll('.trail-leg').length

describe('PlateV — The Self-Directed Survey', () => {
  it('renders the title row and lede', () => {
    render(<PlateV />)
    expect(screen.getByText('PLATE V')).toBeInTheDocument()
    expect(screen.getByText('The Self-Directed Survey')).toBeInTheDocument()
    expect(screen.getByText('SUBJECT · AGENTS')).toBeInTheDocument()
    expect(screen.getByText(/An agent is a model working in a loop/)).toBeInTheDocument()
  })

  it('draws one loop through the model and its harness, with a way in and a way out', () => {
    const { container } = render(<PlateV />)
    expect(routes(container)).toEqual([
      'goal to model',
      'model to permissions',
      'permissions to tools',
      'tools to checks',
      'checks to context',
      'context to model',
      'model to answer',
    ])
  })

  it('keeps the model outside the harness and the four parts inside it', () => {
    const { container } = render(<PlateV />)
    const harness = screen.getByText('THE HARNESS').parentElement as HTMLElement
    const inside = Array.from(harness.querySelectorAll('[data-station]')).map((el) =>
      el.getAttribute('data-station'),
    )
    expect(inside.sort()).toEqual(['checks', 'context', 'permissions', 'tools'])
    expect(harness).not.toContainElement(container.querySelector('[data-station="model"]'))
    expect(within(harness).getByText('ACT')).toBeInTheDocument()
    expect(within(harness).getByText('OBSERVE')).toBeInTheDocument()
  })

  it('opens on the first step, with the model lit', () => {
    const { container } = render(<PlateV />)
    expect(steps()).toHaveLength(10)
    expect(steps()[0]).toBeChecked()
    expect(lit(container)).toEqual(['model'])
  })

  it('lights the place each step happens, and the way there from the step before', () => {
    const { container } = render(<PlateV />)
    const seen = steps().map((radio) => {
      fireEvent.click(radio)
      expect(radio).toBeChecked()
      return [...lit(container), trailLength(container)]
    })
    expect(seen).toEqual([
      ['model', 1],
      // Past permissions, which let a read straight through.
      ['tools', 2],
      ['context', 2],
      ['model', 1],
      ['permissions', 1],
      ['tools', 1],
      ['model', 3],
      ['tools', 2],
      ['checks', 1],
      ['answer', 3],
    ])
  })

  it('names the place and the event of every step in its label', () => {
    render(<PlateV />)
    expect(
      screen.getByRole('radio', {
        name: 'PERMISSIONS The harness asks before an edit. You say yes.',
      }),
    ).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'CHECKS 41 pass, 0 fail.' })).toBeInTheDocument()
    expect(
      screen.getByRole('radio', { name: /^ANSWER .* so the loop ends\.$/ }),
    ).toBeInTheDocument()
  })

  it('explains each part of the harness', () => {
    render(<PlateV />)
    for (const heading of ['TOOLS', 'PERMISSIONS', 'CHECKS', 'CONTEXT']) {
      // Once on the drawing, once in the notes.
      expect(screen.getAllByRole('heading', { name: heading })).toHaveLength(2)
    }
  })

  it('works out how slips add up', () => {
    render(<PlateV />)
    // 0.95^10, 0.95^20, and 0.9975^20 once every slip gets a second try.
    expect(screen.getByText('60%')).toBeInTheDocument()
    expect(screen.getByText('36%')).toBeInTheDocument()
    expect(screen.getByText('95%')).toBeInTheDocument()
  })
})
