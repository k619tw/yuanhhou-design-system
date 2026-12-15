import { useLayoutEffect, useMemo, useRef, type ComponentPropsWithRef, type CSSProperties, type ReactNode, type RefObject } from 'react'
import { mergeRefs } from '../refs'
import './Timeline.css'

export type TimelineSize = 'medium' | 'large'

export interface TimelineItem {
  /** Stable identity for the item. Set it when items can be added, removed or reordered. */
  key?: string
  /** Optional line above the title, such as a date. Caption 1 Emphasized in the brand colour. */
  label?: ReactNode
  title: ReactNode
  description?: ReactNode
}

export interface TimelineProps extends ComponentPropsWithRef<'ol'> {
  items: TimelineItem[]
  /** Figma `Size`. Medium: Body 1 titles, 24 apart. Large: Title 3 titles, 32 apart. */
  size?: TimelineSize
  /**
   * How much of the line is filled in `action/primary`, 0 to 1, from the top. Leave it out for no fill. Each marker
   * fills (Figma `Show filled marker`) once the fill is past its centre. To drive it from scroll without re-rendering, set the
   * `--timeline-progress` CSS variable on the list or a parent instead.
   */
  progress?: number
}

/**
 * Writes `--timeline-at` on each item: where its marker's centre sits along the line, 0 (top) to 1 (bottom). The CSS
 * fills a marker once `--timeline-progress` is past it, so the markers follow the fill without a re-render. It reads
 * every position first and then writes them all, so the browser lays the list out once, and it runs again only when
 * the number of items or the size changes (a ResizeObserver covers text changes, fonts and widths).
 */
function useMarkerPositions(list: RefObject<HTMLOListElement | null>, count: number, size: TimelineSize) {
  useLayoutEffect(() => {
    const ol = list.current
    if (!ol) return
    const measure = () => {
      const line = getComputedStyle(ol, '::before')
      const top = parseFloat(line.top)
      const length = parseFloat(line.height)
      const items = [...ol.children] as HTMLLIElement[]
      const positions = items.map((li) => {
        const marker = getComputedStyle(li, '::before')
        const centre = li.offsetTop + parseFloat(marker.top) + parseFloat(marker.height) / 2
        return length > 0 ? (centre - top) / length : 0
      })
      items.forEach((li, i) => li.style.setProperty('--timeline-at', positions[i].toFixed(4)))
    }
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(ol)
    for (const li of ol.children) observer.observe(li)
    return () => observer.disconnect()
  }, [list, count, size])
}

/** An ordered list of moments on a vertical line: experience, milestones, release history. `ref` reaches the `<ol>`. */
export function Timeline({ items, size = 'medium', progress, className, style, ref, ...rest }: TimelineProps) {
  const list = useRef<HTMLOListElement>(null)
  const refs = useMemo(() => mergeRefs(list, ref), [ref])
  useMarkerPositions(list, items.length, size)
  const classes = ['timeline', `timeline--${size}`, className].filter(Boolean).join(' ')
  const fill = progress === undefined ? undefined : ({ '--timeline-progress': Math.min(Math.max(progress, 0), 1) } as CSSProperties)
  return (
    <ol className={classes} style={{ ...fill, ...style }} {...rest} ref={refs}>
      {items.map((item, i) => (
        <li key={item.key ?? i} className="timeline__item">
          {item.label && <span className="timeline__label text-caption-1 text-emphasized">{item.label}</span>}
          <span className={`timeline__title ${size === 'large' ? 'text-title-3 text-emphasized' : 'text-body-1'}`}>{item.title}</span>
          {item.description && (
            <span className={`timeline__description ${size === 'large' ? 'text-body-1' : 'text-body-2'}`}>{item.description}</span>
          )}
        </li>
      ))}
    </ol>
  )
}
