import type { ComponentPropsWithRef } from 'react'
import { Icon } from '../Icon/Icon'
import './Badge.css'

export type BadgeVariant = 'brand' | 'info' | 'success' | 'warning' | 'error' | 'promote'
export type BadgeAppearance = 'solid' | 'subtle'
export type BadgeSize = 'medium' | 'small'

export interface BadgeProps extends ComponentPropsWithRef<'span'> {
  /** Figma `Type`. */
  variant?: BadgeVariant
  /** Figma `Style`: Solid = high emphasis, Subtle = low emphasis (the default). */
  appearance?: BadgeAppearance
  size?: BadgeSize
  /** Material Symbols name for the optional display-only icon. */
  icon?: string
}

/** Non-interactive status label. Use Button or a chip if it must be clickable. Long text wraps, as on iOS. */
export function Badge({
  variant = 'brand',
  appearance = 'subtle',
  size = 'medium',
  icon,
  className,
  children,
  ...rest
}: BadgeProps) {
  const classes = ['badge', `badge--${variant}`, `badge--${appearance}`, `badge--${size}`, className]
    .filter(Boolean)
    .join(' ')
  return (
    <span className={classes} {...rest}>
      {icon && <Icon name={icon} size="small" />}
      {children}
    </span>
  )
}
