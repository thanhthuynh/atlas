import { useEffect } from 'react'
import { animate } from 'motion/mini'
import { SECTION_IDS } from '@/plates/plates.config'

/**
 * Gold accent as computed by the browser. Plates write gold strokes three
 * ways (attribute hex, `var(--color-gold)`, `stroke-gold` class), so ambient
 * flow matches on the computed value, which normalizes all of them.
 */
const GOLD_STROKE_COMPUTED = 'rgb(216, 166, 87)'
/** Ambient dashed-route flow speed, px per second. */
const DASH_FLOW_SPEED = 14
/** Cubic approximations of the reference easings. */
const EASE_IN_OUT_SINE: [number, number, number, number] = [0.37, 0, 0.63, 1]
const EASE_OUT_BACK: [number, number, number, number] = [0.34, 1.56, 0.64, 1]

const sum = (parts: ReadonlyArray<number>) => parts.reduce((total, part) => total + part, 0)

/** A stroke's dashes and gaps in px, or none if it is solid. An odd count runs twice, as browsers draw it. */
function dashesOf(stroke: SVGGeometryElement): number[] {
  const dashes = (getComputedStyle(stroke).strokeDasharray.match(/[\d.]+/g) ?? []).map(Number)
  return dashes.length % 2 === 0 ? dashes : [...dashes, ...dashes]
}

/**
 * The Atlas entrance grammar (first reveal per section, never re-run):
 * - sheet: opacity 0→1 + rise 14px, 620ms ease-out
 * - SVG strokes: dash-draw to full length, 760ms, 40ms stagger, 200ms base.
 *   A dotted one draws itself in dots
 * - SVG circles: r 0→r + fade, 520ms ease-out-back, 26ms stagger
 * Ambient loops after entrance: gold dashed routes flow (~14px/s), hollow
 * halo circles pulse (r ×1.16, opacity .42→.12, 2.4s mirror). They wait while
 * their section is off the screen.
 * Skipped entirely under prefers-reduced-motion — content stays visible.
 */
export function useAtlasEntrance(): void {
  useEffect(() => {
    if (typeof window === 'undefined') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (typeof window.IntersectionObserver === 'undefined') return

    // Everything runs on the browser's own animations: the ambient loops directly,
    // the entrances through motion/mini, a small layer over the same thing. The full
    // animate() is nine times the size, and nothing here needs it.

    /** The ambient loops of each section that has made its entrance. */
    const loops = new Map<Element, Animation[]>()
    const onScreen = new Set<Element>()

    const sections = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null,
    )

    // Sheets below the fold start hidden so the entrance has something to do.
    for (const section of sections) {
      const sheet = section.querySelector<HTMLElement>('[data-screen-label]')
      if (sheet && section.getBoundingClientRect().top > window.innerHeight) {
        sheet.style.opacity = '0'
      }
    }

    /** A loop nobody can see still drains a phone, so it only runs while its section is on screen. */
    function addLoop(section: Element, loop: Animation): void {
      loops.get(section)?.push(loop)
      if (!onScreen.has(section)) loop.pause()
    }

    function startAmbientFlow(section: Element, stroke: SVGGeometryElement): void {
      const period = sum(dashesOf(stroke))
      if (period <= 0 || getComputedStyle(stroke).stroke !== GOLD_STROKE_COMPUTED) return
      const distance = period * 3
      addLoop(
        section,
        stroke.animate([{ strokeDashoffset: '0' }, { strokeDashoffset: `${-distance}` }], {
          duration: (distance / DASH_FLOW_SPEED) * 1000,
          easing: 'linear',
          iterations: Infinity,
        }),
      )
    }

    function runEntrance(section: HTMLElement): void {
      const sheet = section.querySelector<HTMLElement>('[data-screen-label]')
      if (!sheet) return

      animate(
        sheet,
        { opacity: [0, 1], transform: ['translateY(14px)', 'none'] },
        { duration: 0.62, ease: 'easeOut' },
      )

      // Not the arrowheads, which have no stroke, nor the lines that CSS draws (a lit
      // trail, a lap), which are measured in their own length.
      const strokes = sheet.querySelectorAll<SVGGeometryElement>(
        'svg path:not(marker path, [pathLength]), svg polyline, svg line',
      )
      strokes.forEach((stroke, idx) => {
        let length: number
        try {
          length = stroke.getTotalLength()
        } catch {
          return // detached/non-rendered geometry — leave it static
        }
        if (!length) return
        // Enough dashes to cover the line, then a gap as long as the line. Sliding that
        // along draws it, dots and all. A solid line is one long dash.
        const own = dashesOf(stroke)
        const dashes = sum(own) > 0 ? own : [length, 0]
        const repeats = Math.ceil(length / sum(dashes))
        const pattern = Array.from({ length: repeats }, () => dashes).flat()
        pattern[pattern.length - 1] += length
        stroke.style.strokeDasharray = pattern.join(' ')
        const draw = animate(
          stroke,
          { strokeDashoffset: [repeats * sum(dashes), 0] },
          { duration: 0.76, delay: 0.2 + idx * 0.04, ease: EASE_IN_OUT_SINE },
        )
        // Inline styles would beat whatever React draws next, so none are left behind.
        void draw.then(() => {
          stroke.style.removeProperty('stroke-dasharray')
          stroke.style.removeProperty('stroke-dashoffset')
          startAmbientFlow(section, stroke)
        })
      })

      const circles = Array.from(sheet.querySelectorAll<SVGCircleElement>('svg circle'))
      circles.forEach((circle, idx) => {
        const radius = Number.parseFloat(circle.getAttribute('r') ?? '0')
        if (!radius) return
        const pop = animate(
          circle,
          { r: ['0px', `${radius}px`], opacity: [0, 1] },
          { duration: 0.52, delay: 0.32 + idx * 0.026, ease: EASE_OUT_BACK },
        )
        void pop.then(() => {
          circle.style.removeProperty('r')
          circle.style.removeProperty('opacity')
        })
      })
      for (const circle of circles) {
        if (circle.getAttribute('fill') !== 'none') continue
        const radius = Number.parseFloat(circle.getAttribute('r') ?? '0')
        if (!radius) continue
        addLoop(
          section,
          circle.animate(
            [
              { r: `${radius}px`, opacity: 0.42 },
              { r: `${radius * 1.16}px`, opacity: 0.12 },
            ],
            {
              duration: 2400,
              delay: 900,
              easing: 'ease-in-out',
              iterations: Infinity,
              direction: 'alternate',
            },
          ),
        )
      }
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const { target: section, isIntersecting } of entries) {
          if (isIntersecting) {
            onScreen.add(section)
            loops.get(section)?.forEach((loop) => loop.play())
            if (!loops.has(section)) {
              loops.set(section, [])
              runEntrance(section as HTMLElement)
            }
          } else {
            onScreen.delete(section)
            loops.get(section)?.forEach((loop) => loop.pause())
          }
        }
      },
      // The header covers the top 60px. The rest is a share of the screen, not of the
      // section: a tall plate on a phone could never show 15% of itself at once.
      { rootMargin: '-60px 0px -15% 0px' },
    )
    sections.forEach((section) => io.observe(section))

    return () => {
      io.disconnect()
      loops.forEach((ofSection) => ofSection.forEach((loop) => loop.cancel()))
    }
  }, [])
}
