import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render } from '@testing-library/react'
import { RouteDiagram } from '@/components/RouteDiagram'
import type { Leg, Route } from '@/components/plotRoutes'

const ROUTES: Route[] = [
  { from: 'a', to: 'b' },
  { from: 'b', to: 'a', kind: 'return' },
]

/** Where jsdom should say each station landed; the frame sits at (10, 20). */
let layout: Record<string, [left: number, top: number, width: number, height: number]>
let resize: () => void
let disconnect: ReturnType<typeof vi.fn>

function Diagram({ routes = ROUTES, ...props }: { routes?: Route[]; trail?: Leg[]; lap?: number }) {
  return (
    <RouteDiagram routes={routes} {...props} className="grid">
      <div data-station="a">A</div>
      <div data-station="b">B</div>
    </RouteDiagram>
  )
}

const drawn = (container: HTMLElement) =>
  Array.from(container.querySelectorAll('path[data-from]')).map((el) => el.getAttribute('d'))

describe('RouteDiagram', () => {
  beforeEach(() => {
    layout = { frame: [10, 20, 300, 60], a: [10, 20, 100, 60], b: [210, 20, 100, 60] }
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: Element,
    ) {
      const key = this instanceof HTMLElement ? (this.dataset.station ?? 'frame') : 'frame'
      return new DOMRect(...(layout[key] ?? [0, 0, 0, 0]))
    })
    disconnect = vi.fn()
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          resize = callback
        }
        observe() {}
        disconnect = disconnect
      },
    )
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('draws each route between its measured stations, relative to the frame', () => {
    const { container } = render(<Diagram />)
    expect(drawn(container)).toEqual([
      'M100,22 C150,22 150,22 200,22',
      'M200,38 C150,38 150,38 100,38',
    ])
  })

  it('replots when the layout changes', () => {
    const { container } = render(<Diagram />)
    layout = { frame: [10, 20, 100, 160], a: [10, 20, 100, 60], b: [10, 120, 100, 60] }
    act(() => resize())
    expect(drawn(container)).toEqual(['M42,60 C42,80 42,80 42,100', 'M58,100 C58,80 58,80 58,60'])
  })

  it('lights the legs just stepped along, over the routes they follow', () => {
    const { container, rerender } = render(<Diagram />)
    const legs = () => Array.from(container.querySelectorAll('.trail-leg'))
    expect(legs()).toHaveLength(0)

    rerender(
      <Diagram
        trail={[
          { from: 'a', to: 'b' },
          { from: 'b', to: 'a' },
        ]}
      />,
    )
    expect(legs().map((el) => el.getAttribute('d'))).toEqual(drawn(container))
    // The second leg waits for the first.
    expect(legs().map((el) => (el as SVGPathElement).style.getPropertyValue('--leg'))).toEqual([
      '0',
      '1',
    ])
  })

  it('starts the light again for each new lap, and has none before the first', () => {
    const { container, rerender } = render(<Diagram lap={0} />)
    const light = () => container.querySelector('.lap')
    expect(light()).toBeNull()

    rerender(<Diagram lap={1} />)
    const first = light()
    expect(Array.from(first?.children ?? []).map((el) => el.getAttribute('d'))).toEqual(
      drawn(container),
    )

    rerender(<Diagram lap={1} />)
    expect(light()).toBe(first)
    rerender(<Diagram lap={2} />)
    expect(light()).not.toBe(first)
  })

  it('lights routes on the beats they name, and never an idle one', () => {
    const lit = (routes: Route[]) => {
      const { container, unmount } = render(<Diagram routes={routes} lap={1} />)
      const legs = Array.from(container.querySelectorAll<SVGPathElement>('.lap path'))
      const beats = legs.map((leg) => leg.style.getPropertyValue('--leg'))
      unmount()
      return beats
    }
    // Out, back and out again.
    expect(
      lit([
        { from: 'a', to: 'b', beats: [0, 2] },
        { from: 'b', to: 'a', beats: [1] },
      ]),
    ).toEqual(['0', '2', '1'])
    // Side by side, then the next in line.
    expect(
      lit([
        { from: 'a', to: 'b', beats: [0] },
        { from: 'b', to: 'a', beats: [0] },
      ]),
    ).toEqual(['0', '0'])
    expect(
      lit([
        { from: 'a', to: 'b' },
        { from: 'b', to: 'a', kind: 'idle' },
      ]),
    ).toEqual(['0'])
  })

  it('gives every diagram on the page its own arrowheads', () => {
    const { container } = render(
      <>
        <Diagram />
        <Diagram />
      </>,
    )
    const ids = Array.from(container.querySelectorAll('marker')).map((el) => el.id)
    // One for each of the three kinds of route.
    expect(new Set(ids).size).toBe(6)
    for (const path of container.querySelectorAll('path[data-from]')) {
      const id = path.getAttribute('marker-end')?.match(/^url\(#(.+)\)$/)?.[1]
      expect(ids).toContain(id)
    }
  })

  it('stops watching once it is gone', () => {
    const { unmount } = render(<Diagram />)
    unmount()
    expect(disconnect).toHaveBeenCalledOnce()
  })
})
