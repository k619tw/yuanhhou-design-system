import { useState } from 'react'
import type { ReactNode, Ref } from 'react'
import { Icon } from '../Icon/Icon'
import './Accordion.css'

export interface AccordionProps {
  title: ReactNode
  children: ReactNode
  /** Uncontrolled initial state. */
  defaultExpanded?: boolean
  /** Controlled state; pair with `onExpandedChange`. */
  expanded?: boolean
  /** Called with the new state when the person opens or closes it, or the browser does (find in page, a group). */
  onExpandedChange?: (expanded: boolean) => void
  /** Items with the same `name` are one group: opening one closes the others (the native `<details name>`). */
  name?: string
  disabled?: boolean
  className?: string
  ref?: Ref<HTMLDetailsElement>
}

/**
 * One accordion item, text based like the iOS disclosure group: a label with a chevron (`chevron_right` closed,
 * `expand_more` open) that opens text right under the label. Built on the native `<details>` and `<summary>`, so the
 * browser gives the expanded state to screen readers, opens a closed item when find in page matches its text, and
 * keeps a `name` group to one open item. The chevron is a display-only Utility Icon inside the summary, not a nested
 * button. Stack items for a group; single- vs multi-open is up to the caller (`name`). `ref` reaches the `<details>`.
 */
export function Accordion({
  title,
  children,
  defaultExpanded = false,
  expanded: expandedProp,
  onExpandedChange,
  name,
  disabled,
  className,
  ref,
}: AccordionProps) {
  const [inner, setInner] = useState(defaultExpanded)
  const expanded = expandedProp ?? inner
  const change = (next: boolean) => {
    if (expandedProp === undefined) setInner(next)
    onExpandedChange?.(next)
  }
  return (
    <details
      ref={ref}
      name={name}
      open={expanded}
      className={['accordion', className].filter(Boolean).join(' ')}
      // The browser opened or closed it on its own: find in page, or another item of the group opened.
      onToggle={(event) => {
        if (event.currentTarget.open !== expanded) change(event.currentTarget.open)
      }}
    >
      <summary
        className="accordion__header"
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : undefined}
        onClick={(event) => {
          // React owns `open`, so the state (controlled or not) always matches what is drawn.
          event.preventDefault()
          if (!disabled) change(!expanded)
        }}
      >
        <span className="accordion__title text-body-1">{title}</span>
        <span className="accordion__chevron">
          <Icon name={expanded ? 'expand_more' : 'chevron_right'} size="large" />
        </span>
      </summary>
      <div className="accordion__content text-body-2">{children}</div>
    </details>
  )
}
