import { afterEach, describe, expect, it, vi } from 'vitest'
import { scrollToScene, prefersReducedMotion } from '@/app/scrollToScene'
import { __setReducedMotion } from '../setup'

function mountSection(id: string) {
  const el = document.createElement('section')
  el.id = id
  el.tabIndex = -1
  document.body.appendChild(el)
  return { el, scrollIntoView: vi.spyOn(el, 'scrollIntoView'), focus: vi.spyOn(el, 'focus') }
}

describe('scrollToScene', () => {
  afterEach(() => {
    document.body.innerHTML = ''
    vi.restoreAllMocks()
  })

  it('jumps to the section by default', () => {
    const { scrollIntoView } = mountSection('plate-iii')
    scrollToScene('plate-iii')
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'auto' })
  })

  it('hands the section focus without scrolling a second time', () => {
    const { el, focus } = mountSection('plate-i')
    scrollToScene('plate-i')
    expect(document.activeElement).toBe(el)
    expect(focus).toHaveBeenCalledWith({ preventScroll: true })
  })

  it('scrolls smoothly on request but instantly under reduced motion', () => {
    const { scrollIntoView } = mountSection('gazetteer')
    scrollToScene('gazetteer', { smooth: true })
    expect(scrollIntoView).toHaveBeenLastCalledWith({ behavior: 'smooth' })

    __setReducedMotion(true)
    scrollToScene('gazetteer', { smooth: true })
    expect(scrollIntoView).toHaveBeenLastCalledWith({ behavior: 'auto' })
  })

  it('no-ops when the element is not mounted', () => {
    const { scrollIntoView } = mountSection('home')
    scrollToScene('missing')
    expect(scrollIntoView).not.toHaveBeenCalled()
    expect(document.activeElement).toBe(document.body)
  })
})

describe('prefersReducedMotion', () => {
  it('reflects the media query at call time', () => {
    expect(prefersReducedMotion()).toBe(false)
    __setReducedMotion(true)
    expect(prefersReducedMotion()).toBe(true)
  })
})
