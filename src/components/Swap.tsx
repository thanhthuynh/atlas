import type { ReactNode } from 'react'

/**
 * Text or drawings that change with a pick. All of them share one grid cell and
 * the unpicked ones are hidden, so the cell is always as tall as the tallest
 * and picking never moves the page.
 */
interface SwapProps {
  items: ReadonlyArray<ReactNode>
  picked: number
  /** `div` for blocks; the default suits text inside a paragraph. */
  as?: 'span' | 'div'
  className?: string
}

export function Swap({ items, picked, as: Tag = 'span', className = '' }: SwapProps) {
  return (
    <Tag className={`grid *:col-start-1 *:row-start-1 ${className}`}>
      {items.map((item, i) => (
        <Tag key={i} className={i === picked ? '' : 'invisible'}>
          {item}
        </Tag>
      ))}
    </Tag>
  )
}
