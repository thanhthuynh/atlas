import type { ReactNode } from 'react'
import { PlateCaption } from '@/components/PlateSheet'
import { PLATE_RECORDS, formatReviewed, type ReviewedId } from '@/plates/sources.data'

/**
 * "Read the sounding": the deeper layer under a plate's drawing. Closed, it is
 * one row. Open, a sounding line drops through four depths: a worked example,
 * the main trade-off, which figures are real, and the sources.
 */
interface SoundingPart {
  title: string
  body: ReactNode
}

interface SoundingProps {
  plate: ReviewedId
  /** What opening it gets the reader, in one line. */
  teaser: string
  example: SoundingPart
  tradeOff: SoundingPart
  /** Which of the plate's figures are made up, and which are published. */
  figures: string
}

export function Sounding({ plate, teaser, example, tradeOff, figures }: SoundingProps) {
  return (
    <details className="sounding group rounded-[3px] border border-gold/30">
      <summary
        data-umami-event="cta-sounding"
        data-umami-event-plate={plate}
        // Clicks must land on the summary itself for the analytics attribute.
        className="flex cursor-pointer list-none items-center gap-[14px] rounded-[3px] px-[14px] py-[14px] *:pointer-events-none hover:bg-gold/5 @2xl:px-[20px] [&::-webkit-details-marker]:hidden"
      >
        <span
          aria-hidden="true"
          className="flex h-[17px] w-[17px] flex-none items-center justify-center rounded-full border-[1.5px] border-gold"
        >
          <span className="h-[5px] w-[5px] rounded-full bg-gold" />
        </span>
        <span className="flex-1">
          <span className="block font-display text-[18px] leading-[1.35] font-medium text-gold">
            Read the sounding
          </span>
          <span className="block font-body text-note text-ink-soft">{teaser}</span>
        </span>
        <span
          aria-hidden="true"
          className="mx-[4px] h-[9px] w-[9px] flex-none -translate-y-[2px] rotate-45 border-r-[1.5px] border-b-[1.5px] border-gold group-open:translate-y-[2px] group-open:rotate-225"
        />
      </summary>

      <div className="px-[14px] pt-[10px] pb-[22px] @2xl:px-[20px] @2xl:pb-[26px]">
        <Depth caption="WORKED EXAMPLE" title={example.title}>
          {example.body}
        </Depth>
        <Depth caption="TRADE-OFF" title={tradeOff.title}>
          {tradeOff.body}
        </Depth>
        <Depth caption="FIGURES">
          <p>{figures}</p>
        </Depth>
        <Depth caption="SOURCES" bottom>
          <ul className="grid gap-x-[32px] gap-y-[12px] @3xl:grid-cols-2">
            {PLATE_RECORDS[plate].sources.map((source) => (
              <li key={source.url}>
                <a
                  href={source.url}
                  className="text-ink-bright underline decoration-gold/60 underline-offset-[4px] hover:decoration-gold"
                >
                  {source.title}
                </a>
                <span className="text-ink-muted">{` (${source.from})`}</span>
                <span className="block text-ink-soft">{source.backs}</span>
              </li>
            ))}
          </ul>
        </Depth>
      </div>
    </details>
  )
}

interface DepthProps {
  caption: string
  title?: string
  /** The line ends here, at the lead. */
  bottom?: boolean
  children: ReactNode
}

/** One mark on the sounding line, and what was found there. */
function Depth({ caption, title, bottom = false, children }: DepthProps) {
  return (
    <div
      className={`relative pl-[31px] @3xl:grid @3xl:grid-cols-[150px_minmax(0,1fr)] ${
        bottom ? '' : 'pb-[28px]'
      }`}
    >
      <span
        aria-hidden="true"
        className={`absolute left-[8px] border-l-[1.5px] border-gold/55 ${
          bottom ? '-top-[10px] h-[18px]' : '-top-[10px] bottom-0'
        }`}
      />
      <span
        aria-hidden="true"
        className={`absolute top-[4px] left-[4px] h-[9.5px] w-[9.5px] ${
          bottom ? 'rotate-45 bg-gold' : 'rounded-full border-[1.5px] border-gold bg-sheet'
        }`}
      />
      <PlateCaption className="mb-[6px]">{caption}</PlateCaption>
      <div className="flex max-w-[720px] flex-col gap-[14px] font-body text-note leading-[1.6] text-ink-body">
        {title && (
          <p className="-mb-[6px] font-display text-[18px] leading-[1.35] font-medium text-ink-bright">
            {title}
          </p>
        )}
        {children}
      </div>
    </div>
  )
}

/** The footer's review date for a plate. */
export function Reviewed({ plate }: { plate: ReviewedId }) {
  const { reviewed } = PLATE_RECORDS[plate]
  return (
    <>
      REVIEWED <time dateTime={reviewed}>{formatReviewed(reviewed).toUpperCase()}</time>
    </>
  )
}
