import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'
import { Icon } from '../Icon/Icon'
import './Button.css'

export type ButtonType = 'primary' | 'secondary' | 'tertiary' | 'alert'
export type ButtonSize = 'large' | 'small'

interface ButtonBaseProps {
  /** Figma `Type`. */
  variant?: ButtonType
  /** Figma `Size`: Large 48px (12px vertical padding + 24px line height), Small 36px. */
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
 * link. The same as `Link(...).buttonStyle(.ds(...))` on iOS.
 */
export type ButtonProps = ButtonBaseProps &
  (
    | ({ href?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>)
    | ({ href: string } & AnchorHTMLAttributes<HTMLAnchorElement>)
  )

/** Pressed and Disabled are `:active` and `:disabled`, not props. A link has no Disabled: leave the link out instead. */
export function Button({ variant = 'primary', size = 'large', leadingIcon, trailingIcon, fullWidth, className, children, ...rest }: ButtonProps) {
  const classes = ['btn', `btn--${variant}`, `btn--${size}`, fullWidth && 'btn--full', className]
    .filter(Boolean)
    .join(' ')
  const content = (
    <>
      {leadingIcon && <Icon name={leadingIcon} size="md" />}
      <span className="btn__label">{children}</span>
      {trailingIcon && <Icon name={trailingIcon} size="md" />}
    </>
  )
  if (rest.href !== undefined) {
    return (
      <a className={classes} {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {content}
      </a>
    )
  }
  const { type = 'button', ...button } = rest as ButtonHTMLAttributes<HTMLButtonElement>
  return (
    <button type={type} className={classes} {...button}>
      {content}
    </button>
  )
}
