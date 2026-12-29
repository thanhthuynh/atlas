import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { Site } from '@/App'
import { SECTION_IDS, SECTIONS } from '@/plates/plates.config'

describe('Site — Atlas shell', () => {
  it('renders every section with its canonical id, in scroll order', () => {
    const { container } = render(<Site />)
    const sections = Array.from(container.querySelectorAll('section[id]'))
    expect(sections.map((s) => s.id)).toEqual([...SECTION_IDS])
  })

  it('gives every section landmark a unique aria-label', () => {
    const { container } = render(<Site />)
    const labels = Array.from(container.querySelectorAll('section[id]')).map((s) =>
      s.getAttribute('aria-label'),
    )
    expect(labels).toEqual(SECTIONS.map((s) => s.title))
    expect(new Set(labels).size).toBe(labels.length)
  })

  it('renders a single main landmark and a skip link', () => {
    const { container } = render(<Site />)
    expect(container.querySelectorAll('main')).toHaveLength(1)
    expect(container.querySelector('a.skip-link')).toHaveAttribute('href', '#main')
    expect(container.querySelector('main')).toHaveAttribute('id', 'main')
  })

  it('heads the page with one h1 and every other sheet with an h2', () => {
    render(<Site />)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(SECTION_IDS.length - 1)
  })

  it('renders the volume dividers in order between section groups', () => {
    const { container } = render(<Site />)
    const dividers = Array.from(container.querySelectorAll('main > div[aria-hidden="true"]'))
    expect(dividers.map((d) => d.textContent)).toEqual([
      'VOLUME I · FOUNDATIONS',
      'VOLUME II · AGENTS',
      'VOLUME III · WORKFLOWS',
      'APPENDIX · REFERENCE',
    ])
  })

  it('renders the sticky header with brand and CHARTS · GLOSSARY · ABOUT nav', () => {
    render(<Site />)
    const header = within(screen.getByRole('banner'))
    expect(header.getByText('The Atlas')).toBeInTheDocument()
    expect(header.getByText('CHARTS').closest('a')).toHaveAttribute('href', '#/home')
    expect(header.getByText('GLOSSARY').closest('a')).toHaveAttribute('href', '#/gazetteer')
    expect(header.getByText('ABOUT').closest('a')).toHaveAttribute('href', '#/about')
  })

  it('renders the station rail with every station and the group captions', () => {
    render(<Site />)
    const rail = screen.getByLabelText('Stations')
    const inRail = within(rail)
    expect(rail.querySelectorAll('a[data-route]')).toHaveLength(SECTION_IDS.length)
    expect(inRail.getByText('VOLUME I')).toBeInTheDocument()
    expect(inRail.getByText('VOLUME II')).toBeInTheDocument()
    expect(inRail.getByText('VOLUME III')).toBeInTheDocument()
    expect(inRail.getByText('REFERENCE')).toBeInTheDocument()
    expect(inRail.getByText('IV·D · SOUNDED')).toBeInTheDocument()
  })

  it('offers the same stations in the header menu', () => {
    render(<Site />)
    const menu = screen.getByLabelText('Station menu')
    expect(screen.getByRole('button', { name: 'MENU' })).toHaveAttribute('popovertarget', menu.id)
    const routes = (el: HTMLElement) =>
      Array.from(el.querySelectorAll('a[data-route]')).map((a) => a.getAttribute('data-route'))
    expect(routes(menu)).toEqual([...SECTION_IDS])
    expect(routes(menu)).toEqual(routes(screen.getByLabelText('Stations')))
  })

  it('closes the menu and moves focus to the station picked from it', () => {
    render(<Site />)
    const menu = screen.getByLabelText('Station menu')
    // jsdom has no popover support, so watch for the call.
    const hidePopover = vi.fn()
    menu.hidePopover = hidePopover
    const pick = menu.querySelector('a[data-route="plate-vi"]')
    if (!pick) throw new Error('no Plate VI in the menu')
    fireEvent.click(pick)
    expect(hidePopover).toHaveBeenCalledOnce()
    expect(document.activeElement).toBe(document.getElementById('plate-vi'))
    expect(pick).toHaveAttribute('aria-current', 'true')
  })

  it('marks the CHARTS nav item active for the initial home section', () => {
    render(<Site />)
    const header = within(screen.getByRole('banner'))
    expect(header.getByText('CHARTS').closest('a')).toHaveAttribute('aria-current', 'true')
    expect(header.getByText('GLOSSARY').closest('a')).not.toHaveAttribute('aria-current')
  })
})
