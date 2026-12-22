import type { ComponentPropsWithRef, ReactNode } from 'react'
import './DescriptionList.css'

export interface DescriptionItem {
  /** Stable identity for the item. Set it when items can be added, removed or reordered. */
  key?: string
  term: ReactNode
  details: ReactNode
}

export type DescriptionListLayout = 'grid' | 'rows' | 'side-by-side'

export interface DescriptionListProps extends ComponentPropsWithRef<'dl'> {
  items: DescriptionItem[]
  /**
   * Figma `Layout`. Grid: pairs side by side in columns at least 200 wide. Rows: one pair per row with hairlines, the
   * term above its value. Side by side: the same rows with the term beside its value.
   */
  layout?: DescriptionListLayout
  /** Figma `On color`: on a coloured section, the text and hairlines take the text colour around the list. */
  onColor?: boolean
}

/** `Description List (Web)`: term and value pairs in a `<dl>`. iOS uses the native `LabeledContent`. */
export function DescriptionList({ items, layout = 'grid', onColor = false, className, ...rest }: DescriptionListProps) {
  const classes = ['description-list', `description-list--${layout}`, onColor && 'description-list--on-color', className].filter(Boolean).join(' ')
  const term = layout === 'side-by-side' ? 'text-body-1 text-emphasized' : 'text-caption-1'
  return (
    <dl className={classes} {...rest}>
      {items.map((item, i) => (
        <div key={item.key ?? i} className="description-list__item">
          <dt className={`description-list__term ${term}`}>{item.term}</dt>
          <dd className="description-list__details text-body-1">{item.details}</dd>
        </div>
      ))}
    </dl>
  )
}
