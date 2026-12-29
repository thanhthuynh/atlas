import type { ReactNode } from 'react'

/**
 * The shared chart sheet every Atlas screen renders on. It fills the width it
 * is given and grows with its content. It is also the size container, so plates
 * restack with `@2xl:` (tablet), `@3xl:` (laptop with the rail) and `@5xl:`
 * (desktop) according to the sheet's own width, not the window's.
 *
 * `chart` variant (the numbered plates and the Gazetteer): survey grid, double
 * gold frame, tick strips top and bottom.
 * `hero` variant (Home, Colophon): brighter survey grid + radial vignette,
 * no frame.
 *
 * The `data-screen-label` attribute is the hook for entrance animations and
 * visual-diff tooling.
 */
interface PlateSheetProps {
  label: string
  variant?: 'chart' | 'hero'
  children: ReactNode
}

export function PlateSheet({ label, variant = 'chart', children }: PlateSheetProps) {
  const isHero = variant === 'hero'
  return (
    <div
      data-screen-label={label}
      className="@container relative overflow-hidden rounded-[3px] bg-sheet shadow-sheet"
    >
      <div
        aria-hidden="true"
        className={`absolute inset-0 ${isHero ? 'survey-grid-bright' : 'survey-grid'}`}
      />
      {isHero ? (
        <div aria-hidden="true" className="hero-vignette absolute inset-0" />
      ) : (
        <>
          <div
            aria-hidden="true"
            className="absolute inset-[6px] border border-gold/50 @2xl:inset-[20px] @5xl:inset-[32px]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-[11px] flex flex-col justify-between border border-gold/22 @2xl:inset-[27px] @5xl:inset-[40px]"
          >
            <div className="tick-strip" />
            <div className="tick-strip" />
          </div>
        </>
      )}
      <div
        className={`relative flex flex-col gap-[24px] @2xl:gap-[30px] ${
          isHero
            ? 'px-[20px] py-[32px] @2xl:px-[44px] @2xl:py-[44px] @5xl:px-[60px]'
            : 'px-[25px] py-[38px] @2xl:px-[56px] @2xl:py-[60px] @5xl:px-[88px] @5xl:py-[80px]'
        }`}
      >
        {children}
      </div>
    </div>
  )
}

/**
 * Canonical plate title row: plate number · italic Fraunces title · subject tag,
 * on a gold hairline. The title drops to its own line until all three fit.
 */
interface PlateTitleRowProps {
  no: string
  title: string
  subject: string
}

export function PlateTitleRow({ no, title, subject }: PlateTitleRowProps) {
  const tag =
    'font-mono text-label font-medium tracking-[.1em] whitespace-nowrap @2xl:tracking-[.2em]'
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-[16px] gap-y-[10px] border-b border-gold/30 pb-[16px] @3xl:grid @3xl:grid-cols-[1fr_auto_1fr] @3xl:pb-[20px]">
      <span className={`${tag} text-gold`}>{no}</span>
      <h2 className="order-last basis-full font-display text-[28px] leading-[1.15] font-medium text-ink-display italic @2xl:text-[32px] @3xl:order-none">
        {title}
      </h2>
      <span className={`${tag} text-right text-ink-muted`}>{subject}</span>
    </div>
  )
}

/** Lede paragraph under the title row: centered once the sheet is wide enough. */
export function PlateLede({ children }: { children: ReactNode }) {
  return (
    <p className="mx-auto max-w-[68ch] font-body text-base leading-[1.6] text-ink-body @2xl:text-center @5xl:text-[17px]">
      {children}
    </p>
  )
}

/** Gold mono caption that heads a panel or a column inside a plate. */
interface PlateCaptionProps {
  className?: string
  children: ReactNode
}

export function PlateCaption({ className = 'mb-[14px]', children }: PlateCaptionProps) {
  return (
    <h3 className={`font-mono text-label font-medium tracking-[.14em] text-gold ${className}`}>
      {children}
    </h3>
  )
}

/** Hairline panel with a caption: the plates' standard inset. */
interface PlatePanelProps {
  caption: string
  className?: string
  children: ReactNode
}

export function PlatePanel({ caption, className = '', children }: PlatePanelProps) {
  return (
    <div
      className={`rounded-[3px] border border-gold/22 bg-card px-[16px] py-[16px] @2xl:px-[20px] @2xl:py-[18px] ${className}`}
    >
      <PlateCaption>{caption}</PlateCaption>
      {children}
    </div>
  )
}

/** Canonical footer credits row. */
interface PlateFooterProps {
  left: ReactNode
  right: ReactNode
}

export function PlateFooter({ left, right }: PlateFooterProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-[24px] gap-y-[4px] border-t border-gold/30 pt-[16px] font-mono text-label tracking-[.08em] @2xl:tracking-[.12em]">
      <span className="text-ink-muted">{left}</span>
      <span className="text-ink-soft">{right}</span>
    </div>
  )
}
