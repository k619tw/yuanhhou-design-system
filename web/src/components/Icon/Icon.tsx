import type { ComponentPropsWithRef } from 'react'
import './Icon.css'

export type IconSize = 'small' | 'medium' | 'large'

export interface IconProps extends Omit<ComponentPropsWithRef<'span'>, 'children'> {
  /** Exact Material Symbols name, e.g. `search`, `expand_more`. It must be in the app's icon font (`iconFontHref`). */
  name: string
  /** Figma `Size`: Small 16, Medium 20 (the default), Large 24. */
  size?: IconSize
}

/**
 * Utility Icon: display only (Material Symbols Rounded), hidden from screen readers. If the icon itself triggers an
 * action, use IconButton instead. The name is the font's ligature: `translate="no"` keeps page translation from
 * rewriting it into a word the font does not know.
 */
export function Icon({ name, size = 'medium', className, ...rest }: IconProps) {
  return (
    <span
      className={['icon', `icon--${size}`, className].filter(Boolean).join(' ')}
      aria-hidden="true"
      translate="no"
      {...rest}
    >
      {name}
    </span>
  )
}
