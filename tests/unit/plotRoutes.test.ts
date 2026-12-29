import { describe, expect, it } from 'vitest'
import { LOOP, plotRoutes, type Box, type Route } from '@/components/plotRoutes'

const box = (left: number, top: number, width: number, height: number): Box => ({
  left,
  top,
  right: left + width,
  bottom: top + height,
})

/** First and last point of a path, whatever commands lie between. */
function ends(path: string | undefined) {
  if (!path) throw new Error('no path')
  let x = 0
  let y = 0
  const points = Array.from(path.matchAll(/([MCQHV])([^MCQHV]*)/g)).map(([, command, args]) => {
    const n = (args ?? '')
      .trim()
      .split(/[\s,]+/)
      .map(Number)
    if (command === 'H') x = n[0] ?? NaN
    else if (command === 'V') y = n[0] ?? NaN
    else [x = NaN, y = NaN] = n.slice(-2)
    return [x, y]
  })
  return [points[0], points[points.length - 1]]
}

function plot(boxes: Record<string, Box>, routes: Route[]) {
  return plotRoutes(new Map(Object.entries(boxes)), routes)
}

describe('plotRoutes', () => {
  it('joins facing edges of stations side by side, in either direction', () => {
    const boxes = { a: box(0, 0, 100, 60), b: box(200, 40, 100, 60) }
    const [there] = plot(boxes, [{ from: 'a', to: 'b' }])
    const [back] = plot(boxes, [{ from: 'b', to: 'a' }])
    expect(ends(there)).toEqual([
      [100, 30],
      [200, 70],
    ])
    expect(ends(back)).toEqual([
      [200, 70],
      [100, 30],
    ])
  })

  it('joins bottom to top once the stations are stacked', () => {
    const [path] = plot({ a: box(0, 0, 100, 60), b: box(0, 100, 100, 60) }, [
      { from: 'a', to: 'b' },
    ])
    expect(path).toBe('M50,60 C50,80 50,80 50,100')
  })

  it('takes the axis with the wider gap when both are clear', () => {
    // 100px apart sideways, 10px apart downwards: still side by side.
    const [path] = plot({ a: box(0, 0, 100, 60), b: box(200, 70, 100, 60) }, [
      { from: 'a', to: 'b' },
    ])
    expect(ends(path)).toEqual([
      [100, 30],
      [200, 100],
    ])
  })

  it('drops straight from a wide station to whatever sits under it, both ways', () => {
    const boxes = {
      wide: box(0, 0, 300, 60),
      left: box(20, 100, 80, 60),
      right: box(200, 100, 80, 60),
    }
    const [down, up] = plot(boxes, [
      { from: 'wide', to: 'right' },
      { from: 'left', to: 'wide' },
    ])
    expect(ends(down)).toEqual([
      [240, 60],
      [240, 100],
    ])
    expect(ends(up)).toEqual([
      [60, 100],
      [60, 60],
    ])
  })

  it('leaves from the middle when the other station is past the end of the side', () => {
    const [path] = plot({ a: box(0, 0, 100, 60), b: box(90, 100, 100, 60) }, [
      { from: 'a', to: 'b' },
    ])
    expect(ends(path)).toEqual([
      [50, 60],
      [140, 100],
    ])
  })

  it('keeps two-way traffic in separate lanes', () => {
    const [out, home] = plot({ a: box(0, 0, 100, 60), b: box(200, 0, 100, 60) }, [
      { from: 'a', to: 'b' },
      { from: 'b', to: 'a', kind: 'return' },
    ])
    expect(ends(out)).toEqual([
      [100, 22],
      [200, 22],
    ])
    expect(ends(home)).toEqual([
      [200, 38],
      [100, 38],
    ])
  })

  it('sends a stack of parallel stations round the margins, out left and home right', () => {
    const stack = {
      hub: box(0, 0, 300, 60),
      one: box(40, 100, 220, 60),
      two: box(40, 200, 220, 60),
    }
    const [toOne, toTwo, fromOne, fromTwo] = plot(stack, [
      { from: 'hub', to: 'one' },
      { from: 'hub', to: 'two' },
      { from: 'one', to: 'hub', kind: 'return' },
      { from: 'two', to: 'hub', kind: 'return' },
    ])
    // Halfway across each 40px margin, turning in at the middle of the station.
    expect(ends(toOne)).toEqual([
      [20, 60],
      [40, 130],
    ])
    expect(ends(toTwo)).toEqual([
      [20, 60],
      [40, 230],
    ])
    expect(ends(fromOne)).toEqual([
      [260, 130],
      [280, 60],
    ])
    expect(ends(fromTwo)).toEqual([
      [260, 230],
      [280, 60],
    ])
  })

  it('goes straight down a chain, where nothing stands between neighbours', () => {
    const chain = {
      a: box(0, 0, 200, 60),
      b: box(0, 100, 200, 60),
      c: box(0, 200, 200, 60),
    }
    const paths = plot(chain, [
      { from: 'a', to: 'b' },
      { from: 'b', to: 'c' },
    ])
    expect(paths.map(ends)).toEqual([
      [
        [100, 60],
        [100, 100],
      ],
      [
        [100, 160],
        [100, 200],
      ],
    ])
  })

  it('turns upwards when the hub is at the bottom of the stack', () => {
    const [, second] = plot(
      { one: box(40, 0, 220, 60), two: box(40, 100, 220, 60), hub: box(0, 200, 300, 60) },
      [
        { from: 'hub', to: 'two' },
        { from: 'hub', to: 'one' },
      ],
    )
    expect(ends(second)).toEqual([
      [20, 200],
      [40, 30],
    ])
  })

  it('loops back over the top of a row, clear of the stations it passes', () => {
    const row = {
      a: box(0, 50, 60, 60),
      b: box(100, 40, 60, 80),
      c: box(200, 50, 60, 60),
    }
    const [, , back] = plot(row, [
      { from: 'a', to: 'b' },
      { from: 'b', to: 'c' },
      { from: 'c', to: 'a', kind: 'return' },
    ])
    expect(ends(back)).toEqual([
      [230, 50],
      [30, 50],
    ])
    // The tallest station it passes sets the height.
    expect(back).toContain(`,${40 - LOOP} `)
  })

  it('loops back up the left of a chain, which has no margins to use', () => {
    const chain = {
      a: box(50, 0, 200, 60),
      b: box(50, 100, 200, 60),
      c: box(50, 200, 200, 60),
    }
    const [there, , back] = plot(chain, [
      { from: 'a', to: 'b' },
      { from: 'b', to: 'c' },
      { from: 'c', to: 'a', kind: 'return' },
    ])
    expect(ends(back)).toEqual([
      [50, 230],
      [50, 30],
    ])
    expect(back).toContain(`Q${50 - LOOP},`)
    // The chain itself still runs straight down the middle.
    expect(ends(there)).toEqual([
      [150, 60],
      [150, 100],
    ])
  })

  it('leaves a route to an unknown station blank and still plots the rest', () => {
    const [missing, path] = plot({ a: box(0, 0, 100, 60), b: box(200, 0, 100, 60) }, [
      { from: 'a', to: 'nowhere' },
      { from: 'a', to: 'b' },
    ])
    expect(missing).toBe('')
    expect(path).not.toBe('')
  })
})
