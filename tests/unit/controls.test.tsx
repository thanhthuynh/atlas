import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { ChipGroup, Dial, Gist, SearchField } from '@/components/controls'

describe('Dial', () => {
  it('hands back a number, and says its value in words', () => {
    const onChange = vi.fn()
    render(
      <Dial
        label="TURNS"
        name="Turns of work"
        value={3}
        display="3"
        valueText="3 turns, 62K used"
        min={0}
        max={10}
        step={1}
        onChange={onChange}
      />,
    )
    const slider = screen.getByRole('slider', { name: 'Turns of work' })
    expect(slider).toHaveAttribute('aria-valuetext', '3 turns, 62K used')
    fireEvent.change(slider, { target: { value: '7' } })
    expect(onChange).toHaveBeenCalledWith(7)
  })
})

describe('ChipGroup', () => {
  const setup = () => {
    const onChange = vi.fn()
    render(
      <ChipGroup
        label="EFFORT"
        options={[
          { value: 'low', label: 'LOW' },
          { value: 'high', label: 'HIGH' },
        ]}
        value="low"
        onChange={onChange}
        event="cta-plate-control"
      />,
    )
    return onChange
  }

  it('is a labelled radio group, so the arrow keys work it', () => {
    setup()
    expect(screen.getByRole('radiogroup', { name: 'EFFORT' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'LOW' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'HIGH' })).not.toBeChecked()
  })

  it('hands back the chosen value and carries its analytics event', () => {
    const onChange = setup()
    const high = screen.getByRole('radio', { name: 'HIGH' })
    fireEvent.click(high)
    expect(onChange).toHaveBeenCalledWith('high')
    expect(high).toHaveAttribute('data-umami-event', 'cta-plate-control')
    expect(high).toHaveAttribute('data-umami-event-mode', 'high')
  })
})

describe('Gist', () => {
  it('says what the pick means, and holds room for the longest', () => {
    const all = ['Short.', 'A good deal longer than the first.']
    const { rerender } = render(<Gist all={all} picked={0} />)
    const said = screen.getByRole('status')
    expect(said).toHaveTextContent('Short.')
    // Every sentence is there to be measured, but only the picked one is read out.
    const room = Array.from(said.parentElement?.querySelectorAll('[aria-hidden="true"]') ?? [])
    expect(room.map((copy) => copy.textContent)).toEqual(all)
    for (const copy of room) expect(copy).toHaveClass('invisible')

    // The same element says the next one, or a screen reader would not hear it change.
    rerender(<Gist all={all} picked={1} />)
    expect(screen.getByRole('status')).toBe(said)
    expect(said).toHaveTextContent('A good deal longer than the first.')
  })
})

describe('SearchField', () => {
  it('is a labelled search box that hands back what was typed', () => {
    const onChange = vi.fn()
    render(
      <SearchField label="SEARCH" value="" placeholder="A word" onChange={onChange}>
        <p>49 TERMS</p>
      </SearchField>,
    )
    // The count beside it must stay out of the name.
    fireEvent.change(screen.getByRole('searchbox', { name: 'SEARCH' }), {
      target: { value: 'loop' },
    })
    expect(onChange).toHaveBeenCalledWith('loop')
  })
})
