import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { Reviewed, Sounding } from '@/components/Sounding'
import { ScaleBars } from '@/components/ScaleBars'
import { PLATE_RECORDS } from '@/plates/sources.data'

function renderSounding() {
  const { container } = render(
    <Sounding
      plate="plate-iii"
      teaser="What it costs."
      example={{ title: 'An example', body: <p>Example body.</p> }}
      tradeOff={{ title: 'A trade-off', body: <p>Trade-off body.</p> }}
      figures="All made up."
    />,
  )
  const details = container.querySelector('details')
  if (!details) throw new Error('no sounding')
  return details
}

describe('Sounding', () => {
  it('starts closed, with a teaser that says what is inside', () => {
    const details = renderSounding()
    expect(details.open).toBe(false)
    const summary = details.querySelector('summary')
    expect(summary).toHaveTextContent('Read the sounding')
    expect(summary).toHaveTextContent('What it costs.')
    expect(summary).toHaveAttribute('data-umami-event', 'cta-sounding')
    expect(summary).toHaveAttribute('data-umami-event-plate', 'plate-iii')
  })

  it('drops through the four depths in order', () => {
    const details = renderSounding()
    expect(
      within(details)
        .getAllByRole('heading', { hidden: true })
        .map((el) => el.textContent),
    ).toEqual(['WORKED EXAMPLE', 'TRADE-OFF', 'FIGURES', 'SOURCES'])
    expect(details).toHaveTextContent('Example body.')
    expect(details).toHaveTextContent('Trade-off body.')
    expect(details).toHaveTextContent('All made up.')
  })

  it('links every source on the plate’s record', () => {
    const details = renderSounding()
    const links = Array.from(details.querySelectorAll('a'))
    expect(links.map((link) => link.getAttribute('href'))).toEqual(
      PLATE_RECORDS['plate-iii'].sources.map((source) => source.url),
    )
  })
})

describe('Reviewed', () => {
  it('gives the date in words and in machine form', () => {
    render(<Reviewed plate="plate-i" />)
    const { reviewed } = PLATE_RECORDS['plate-i']
    expect(screen.getByText('29 DEC 2026')).toHaveAttribute('datetime', reviewed)
  })
})

describe('ScaleBars', () => {
  it('draws every bar against the longest one', () => {
    const { container } = render(
      <ScaleBars
        bars={[
          { label: 'Long', value: 200, display: '200' },
          { label: 'Short', value: 50, display: '50', highlight: true },
        ]}
      />,
    )
    const widths = Array.from(container.querySelectorAll<HTMLElement>('[style*="width"]')).map(
      (el) => el.style.width,
    )
    expect(widths).toEqual(['100%', '25%'])
    expect(screen.getAllByRole('definition').map((el) => el.textContent)).toEqual(['200', '50'])
  })
})
