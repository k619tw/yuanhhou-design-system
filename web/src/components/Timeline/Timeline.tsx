import { useLayoutEffect, useRef, type CSSProperties, type RefObject, type HTMLAttributes, type ReactNode } from 'react'
import './Timeline.css'

export type TimelineSize = 'medium' | 'large'

export interface TimelineItem {
  key?: string
  /** Optional line above the title, such as a date. Caption 1 Emphasized in the brand colour. */
  label?: ReactNode
  title: ReactNode
  description?: ReactNode
}

export interface TimelineProps extends HTMLAttributes<HTMLOListElement> {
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
 * fills a marker once `--timeline-progress` is past it, so the markers follow the fill without a re-render.
 */
function useMarkerPositions(list: RefObject<HTMLOListElement | null>, items: TimelineItem[], size: TimelineSize) {
  useLayoutEffect(() => {
    const ol = list.current
    if (!ol) return
    const measure = () => {
      const line = getComputedStyle(ol, '::before')
      const top = parseFloat(line.top)
      const length = parseFloat(line.height)
      for (const li of ol.children as HTMLCollectionOf<HTMLLIElement>) {
        const marker = getComputedStyle(li, '::before')
        const centre = li.offsetTop + parseFloat(marker.top) + parseFloat(marker.height) / 2
        const at = length > 0 ? (centre - top) / length : 0
        li.style.setProperty('--timeline-at', at.toFixed(4))
      }
    }
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(ol)
    for (const li of ol.children) observer.observe(li)
    return () => observer.disconnect()
  }, [list, items, size])
}

/** An ordered list of moments on a vertical line: experience, milestones, release history. */
export function Timeline({ items, size = 'medium', progress, className, style, ...rest }: TimelineProps) {
  const list = useRef<HTMLOListElement>(null)
  useMarkerPositions(list, items, size)
  const classes = ['timeline', `timeline--${size}`, className].filter(Boolean).join(' ')
  const fill = progress === undefined ? undefined : ({ '--timeline-progress': Math.min(Math.max(progress, 0), 1) } as CSSProperties)
  return (
    <ol ref={list} className={classes} style={{ ...fill, ...style }} {...rest}>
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
