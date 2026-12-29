import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { PlateI } from '@/plates/PlateI'

const turns = () => screen.getByRole('slider', { name: 'Turns of work' })

/** The status line beside a window's name. */
const statusOf = (name: string) =>
  screen.getByRole('heading', { name }).parentElement?.querySelector('p')?.textContent

/** Widths of the drawn parts, as percentages: the 1M bar's four, then the 200K bar's. */
function partWidths(container: HTMLElement): number[] {
  return Array.from(container.querySelectorAll<HTMLElement>('[data-part]')).map((el) =>
    parseFloat(el.style.width),
  )
}
const total = (widths: number[]) => widths.reduce((sum, width) => sum + width, 0)

describe('PlateI', () => {
  it('renders the title row and lede', () => {
    render(<PlateI />)
    expect(screen.getByText('PLATE I')).toBeInTheDocument()
    expect(screen.getByText('The Boundaries of Memory')).toBeInTheDocument()
    expect(screen.getByText('SUBJECT · CONTEXT')).toBeInTheDocument()
    expect(
      screen.getByText(/A model can only work with what is in its context window/),
    ).toBeInTheDocument()
  })

  it('opens on a session that has compacted the small window but not the large one', () => {
    render(<PlateI />)
    expect(statusOf('1M window')).toBe('296K used, not compacted yet')
    expect(statusOf('200K window')).toBe('156K used, compacted once')
  })

  it('draws each window true to its own size', () => {
    const { container } = render(<PlateI />)
    const widths = partWidths(container)
    expect(widths).toHaveLength(8)
    expect(total(widths.slice(0, 4))).toBeCloseTo((296 / 1000) * 100, 5)
    expect(total(widths.slice(4))).toBeCloseTo((156 / 200) * 100, 5)
  })

  it('fills the window as turns are added, then compacts it', () => {
    render(<PlateI />)
    fireEvent.change(turns(), { target: { value: '19' } })
    expect(statusOf('1M window')).toBe('350K used, not compacted yet')
    fireEvent.change(turns(), { target: { value: '20' } })
    expect(statusOf('1M window')).toBe('30K used, compacted once')
    expect(turns()).toHaveAttribute(
      'aria-valuetext',
      expect.stringContaining('1M window: 30K used, compacted once.'),
    )
  })

  it('lets the 1M window fill up when told to', () => {
    render(<PlateI />)
    expect(screen.getByText(/compacts at 367K/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: 'WHEN FULL' }))
    expect(screen.getByText(/compacts at 967K/)).toBeInTheDocument()
    fireEvent.change(turns(), { target: { value: '53' } })
    expect(statusOf('1M window')).toBe('962K used, not compacted yet')
  })

  it('lists what fills both windows', () => {
    render(<PlateI />)
    const rows = screen.getAllByRole('row').map((row) => row.textContent)
    expect(rows).toEqual([
      'WHAT FILLS IT1M200K',
      'Instructions and tools8K8K',
      'Summary of older turns04K',
      'Files and tool results224K112K',
      'Messages and replies64K32K',
      'Still open704K44K',
    ])
  })

  it('explains what counts, compaction, context rot and caching', () => {
    render(<PlateI />)
    for (const heading of ['WHAT COUNTS', 'WHEN IT FILLS', 'CONTEXT ROT', 'PROMPT CACHING']) {
      expect(screen.getByRole('heading', { name: heading })).toBeInTheDocument()
    }
  })

  it('works the caching example from the published prices', () => {
    render(<PlateI />)
    // 50,000 × 20, against one write at 1.25 and nineteen reads at a tenth.
    expect(screen.getByText('1,000,000')).toBeInTheDocument()
    expect(screen.getByText('157,500')).toBeInTheDocument()
    expect(screen.getByText(/that is 84% less/)).toBeInTheDocument()
  })
})
