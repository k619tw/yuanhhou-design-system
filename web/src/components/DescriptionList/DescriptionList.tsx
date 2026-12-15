import type { ComponentPropsWithRef, ReactNode } from 'react'
import './DescriptionList.css'

export interface DescriptionItem {
  /** Stable identity for the item. Set it when items can be added, removed or reordered. */
  key?: string
  term: ReactNode
  details: ReactNode
}

export interface DescriptionListProps extends ComponentPropsWithRef<'dl'> {
  items: DescriptionItem[]
  /** Figma `Layout`. Grid: pairs side by side in columns at least 200 wide. Rows: one pair per row with hairlines. */
  layout?: 'grid' | 'rows'
}

/** `Description List (Web)`: term and value pairs in a `<dl>`. iOS uses the native `LabeledContent`. */
export function DescriptionList({ items, layout = 'grid', className, ...rest }: DescriptionListProps) {
  const classes = ['description-list', `description-list--${layout}`, className].filter(Boolean).join(' ')
  return (
    <dl className={classes} {...rest}>
      {items.map((item, i) => (
        <div key={item.key ?? i} className="description-list__item">
          <dt className="description-list__term text-caption-1">{item.term}</dt>
          <dd className="description-list__details text-body-1">{item.details}</dd>
        </div>
      ))}
    </dl>
  )
}
