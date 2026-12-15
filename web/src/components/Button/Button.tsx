import type { ComponentPropsWithRef, ReactNode } from 'react'
import { Icon } from '../Icon/Icon'
import './Button.css'

export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'alert'
export type ButtonSize = 'large' | 'small'

interface ButtonBaseProps {
  /** Figma `Type`. */
  variant?: ButtonVariant
  /** Figma `Size`: Large 48px (12px vertical padding + 24px line height), Small 36px. Both grow when the label wraps. */
  size?: ButtonSize
  /** Material Symbols name for the `Show leading icon` slot. */
  leadingIcon?: string
  /** Material Symbols name for the `Show trailing icon` slot. */
  trailingIcon?: string
  /** Fill the container width (layout concern, not a Figma variant). */
  fullWidth?: boolean
  children?: ReactNode
}

/**
 * Without `href`, a `<button>` (an action). With `href`, an `<a>` with the button's look (navigation that needs a
 * button's emphasis, such as "View work"): a real link, so it opens in a new tab, shows its address and is read as a
 * link. The same as `Link(...).buttonStyle(.ds(...))` on iOS. `ref` reaches the `<button>` or the `<a>`.
 */
export type ButtonProps = ButtonBaseProps &
  (({ href?: undefined } & ComponentPropsWithRef<'button'>) | ({ href: string } & ComponentPropsWithRef<'a'>))

/**
 * Pressed and Disabled are `:active` and `:disabled`, not props. A link has no Disabled: leave the link out instead.
 * Long labels wrap onto more lines instead of overflowing, as on iOS.
 */
export function Button({ variant = 'primary', size = 'large', leadingIcon, trailingIcon, fullWidth, className, children, ...rest }: ButtonProps) {
  const classes = ['btn', `btn--${variant}`, `btn--${size}`, fullWidth && 'btn--full', className]
    .filter(Boolean)
    .join(' ')
  const content = (
    <>
      {leadingIcon && <Icon name={leadingIcon} />}
      <span className="btn__label">{children}</span>
      {trailingIcon && <Icon name={trailingIcon} />}
    </>
  )
  if (rest.href !== undefined) {
    return (
      <a className={classes} {...(rest as ComponentPropsWithRef<'a'>)}>
        {content}
      </a>
    )
  }
  const { type = 'button', ...button } = rest as ComponentPropsWithRef<'button'>
  return (
    <button type={type} className={classes} {...button}>
      {content}
    </button>
  )
}
