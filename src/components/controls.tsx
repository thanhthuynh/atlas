import { useId, type CSSProperties, type ReactNode } from 'react'
import type { AnalyticsEvent } from '@/analytics/events'

/**
 * The controls a reader turns on a plate. Both kinds are native inputs, so the
 * arrow keys work them and never page the atlas (see useKeyboardNav).
 */

const CONTROL_LABEL = 'flex-none font-mono text-label font-medium tracking-[.1em] text-ink-muted'

/** The gold-framed strip a plate's controls sit in. */
interface ControlStripProps {
  style?: CSSProperties
  children: ReactNode
}

export function ControlStrip({ style, children }: ControlStripProps) {
  return (
    <div
      className="flex flex-col gap-[10px] rounded-[3px] border border-gold/45 bg-sheet px-[16px] py-[14px] @2xl:flex-row @2xl:flex-wrap @2xl:items-center @2xl:justify-center @2xl:gap-x-[26px]"
      style={style}
    >
      {children}
    </div>
  )
}

interface DialProps {
  label: string
  /** Accessible name for the slider. */
  name: string
  value: number
  /** The value as shown beside the slider. */
  display: string
  /** What a screen reader says for the value, when `display` is not enough. */
  valueText?: string
  min: number
  max: number
  step: number
  /** A longer slider, for a dial with many steps. */
  long?: boolean
  onChange: (value: number) => void
}

export function Dial({
  label,
  name,
  value,
  display,
  valueText,
  min,
  max,
  step,
  long = false,
  onChange,
}: DialProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-[12px]">
      <span className={CONTROL_LABEL}>{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        aria-label={name}
        aria-valuetext={valueText}
        className={`order-last h-[28px] w-full accent-gold @2xl:order-none ${
          long ? '@2xl:w-[260px]' : '@2xl:w-[130px]'
        }`}
      />
      <span className="w-[32px] text-right font-mono text-label font-medium text-gold">
        {display}
      </span>
    </div>
  )
}

interface ChipGroupProps<T extends string> {
  label: string
  options: ReadonlyArray<{ value: T; label: string }>
  value: T
  onChange: (value: T) => void
  event: AnalyticsEvent
}

/** Pick one of a few settings. */
export function ChipGroup<T extends string>({
  label,
  options,
  value,
  onChange,
  event,
}: ChipGroupProps<T>) {
  const name = useId()
  return (
    <div
      role="radiogroup"
      aria-labelledby={`${name}label`}
      className="flex flex-wrap items-center gap-[8px]"
    >
      <span id={`${name}label`} className={`${CONTROL_LABEL} w-full @2xl:w-auto @2xl:pr-[4px]`}>
        {label}
      </span>
      {options.map((option) => (
        <label
          key={option.value}
          className="flex h-[36px] grow basis-[28%] cursor-pointer items-center justify-center rounded-[2px] border border-ink-nav/35 px-[13px] font-mono text-label font-medium tracking-[.08em] whitespace-nowrap text-ink-muted has-checked:border-gold has-checked:bg-gold has-checked:text-sheet has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-gold @2xl:basis-auto"
        >
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
            className="sr-only"
            data-umami-event={event}
            data-umami-event-mode={option.value}
          />
          {option.label}
        </label>
      ))}
    </div>
  )
}
