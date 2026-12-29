/**
 * Volume divider that sits between section groups in the scroll column:
 * hairline — centered gold mono label — hairline.
 */
interface VolumeDividerProps {
  label: string
}

export function VolumeDivider({ label }: VolumeDividerProps) {
  return (
    <div aria-hidden="true" className="mt-[14px] flex items-center gap-[18px]">
      <div className="flex-1 border-t border-gold/22" />
      <span className="font-mono text-label font-medium tracking-[.16em] text-gold sm:tracking-[.3em]">
        {label}
      </span>
      <div className="flex-1 border-t border-gold/22" />
    </div>
  )
}
