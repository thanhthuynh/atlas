import { useId, type CSSProperties, type ReactNode } from 'react'
import type { AnalyticsEvent } from '@/analytics/events'

/**
 * The controls a reader turns on a plate. All of them are native inputs, so the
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

interface GistProps {
  /** What each setting means, in the order of the settings. */
  all: ReadonlyArray<string>
  picked: number
  /** Centered in a strip. Outside one, give it a place of its own. */
  className?: string
}

/**
 * What the reader's pick means, in a sentence beside its control. It holds room for
 * the longest, so picking never moves the page, and screen readers hear it change.
 */
export function Gist({ all, picked, className = '@2xl:text-center' }: GistProps) {
  return (
    <div
      className={`grid font-body text-note text-ink-bright *:col-start-1 *:row-start-1 ${className}`}
    >
      {all.map((gist) => (
        <p key={gist} aria-hidden="true" className="invisible">
          {gist}
        </p>
      ))}
      <p role="status">{all[picked]}</p>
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
    <div className="flex flex-wrap items-center justify-between gap-x-[12px] gap-y-[4px]">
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
  // On a phone, chips go three to a row, or two when a label is long.
  const size = options.some((option) => option.label.length > 8)
    ? 'basis-[40%] @2xl:px-[10px] @5xl:px-[13px]'
    : 'basis-[28%]'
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
          className={`${size} flex h-[36px] grow cursor-pointer items-center justify-center rounded-[2px] border border-ink-nav/35 px-[13px] font-mono text-label font-medium tracking-[.08em] whitespace-nowrap text-ink-muted has-checked:border-gold has-checked:bg-gold has-checked:text-sheet has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-gold @2xl:grow-0 @2xl:basis-auto`}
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

interface SearchFieldProps {
  label: string
  value: string
  placeholder: string
  onChange: (value: string) => void
  /** What was found. It sits beside the label on a phone, and after the field elsewhere. */
  children: ReactNode
}

/** Narrow a list by typing. The text is 16px: iPhones zoom in on anything smaller. */
export function SearchField({ label, value, placeholder, onChange, children }: SearchFieldProps) {
  const id = useId()
  return (
    <div className="grid grid-cols-[1fr_auto] items-center gap-x-[12px] gap-y-[8px] @2xl:flex">
      <label htmlFor={id} className={CONTROL_LABEL}>
        {label}
      </label>
      <div className="@2xl:order-last">{children}</div>
      <input
        id={id}
        type="search"
        value={value}
        placeholder={placeholder}
        autoCapitalize="none"
        autoComplete="off"
        spellCheck={false}
        onChange={(event) => onChange(event.target.value)}
        className="col-span-2 h-[40px] w-full rounded-[2px] border border-ink-nav/60 bg-page px-[12px] font-body text-base text-ink-bright scheme-dark placeholder:text-ink-muted @2xl:h-[36px] @2xl:w-[200px]"
      />
    </div>
  )
}
