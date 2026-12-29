/** Labelled bars drawn on one shared scale. */
export interface ScaleBar {
  label: string
  value: number
  /** The value as written beside its bar. */
  display: string
  /** The bar the example is about. */
  highlight?: boolean
}

interface ScaleBarsProps {
  bars: ReadonlyArray<ScaleBar>
  /** What a full bar stands for, such as 1 for shares. The longest bar, if not given. */
  full?: number
}

export function ScaleBars({ bars, full }: ScaleBarsProps) {
  const scale = full ?? Math.max(...bars.map((bar) => bar.value))
  return (
    // Its own container: a narrow column gets the stacked rows on any sheet.
    <div className="@container">
      <dl className="flex flex-col gap-[10px]">
        {bars.map(({ label, value, display, highlight = false }) => (
          <div
            key={label}
            // Stacked, the bar drops to the group's foot, under its label and value.
            className="relative flex justify-between gap-x-[16px] pb-[13px] @md:grid @md:grid-cols-[minmax(0,230px)_1fr] @md:pb-0"
          >
            <dt className="text-ink-soft">{label}</dt>
            <dd className="flex items-center gap-x-[16px]">
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-[8px] flex-1 bg-gold/8 @md:static"
              >
                <span
                  className={`block h-full ${highlight ? 'bg-gold' : 'bg-blue'}`}
                  style={{ width: `${(value / scale) * 100}%` }}
                />
              </span>
              <span
                className={`text-right font-mono text-[13px] font-medium @md:w-[72px] ${
                  highlight ? 'text-gold' : 'text-ink-bright'
                }`}
              >
                {display}
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
