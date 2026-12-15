import type { ComponentPropsWithRef } from 'react'
import { Icon } from '../Icon/Icon'
import type { IconSize } from '../Icon/Icon'
import './IconButton.css'

export type IconButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'alert'
export type IconButtonSize = 'large' | 'small'

export interface IconButtonProps extends Omit<ComponentPropsWithRef<'button'>, 'children'> {
  /** Material Symbols name. */
  icon: string
  /** Required accessible name: the icon alone has no text. */
  'aria-label': string
  /** Figma `Type`. */
  variant?: IconButtonVariant
  /** Large 48px, Small 32px. */
  size?: IconButtonSize
  /** Glyph size; Figma variants use Large 24, nested uses (Input, Modal) override to Medium 20. */
  iconSize?: IconSize
}

/** Interactive icon-only button. For a display-only icon use Icon. `ref` reaches the `<button>`. */
export function IconButton({
  icon,
  variant = 'primary',
  size = 'large',
  iconSize = 'large',
  className,
  type = 'button',
  ...rest
}: IconButtonProps) {
  const classes = ['icon-btn', `icon-btn--${variant}`, `icon-btn--${size}`, className]
    .filter(Boolean)
    .join(' ')
  return (
    <button type={type} className={classes} {...rest}>
      <Icon name={icon} size={iconSize} />
    </button>
  )
}
