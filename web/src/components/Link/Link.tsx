import type { ComponentPropsWithRef } from 'react'
import './Link.css'

export type LinkSize = 'body-1' | 'body-2' | 'caption-1' | 'title-3'

export interface LinkProps extends ComponentPropsWithRef<'a'> {
  /** Figma `Size`: the Emphasized weight of Body 1, Body 2, Caption 1 or Title 3. Match the text around the link. */
  size?: LinkSize
  /**
   * Figma `On color`: on a coloured section or a brand fill, the link, its underline and its focus ring take the text
   * colour around it instead of `action/primary`.
   */
  onColor?: boolean
}

/**
 * A text link that goes somewhere (a page, a section, a site). Renders a real `<a>`; for actions use `Button`.
 * Hover thickens the underline; focus is a 2px `--color-border-focus` outline. All anchor props and `ref` reach the `<a>`.
 */
export function Link({ size = 'body-1', onColor = false, className, children, ...rest }: LinkProps) {
  const classes = ['link', `link--${size}`, onColor && 'link--on-color', className].filter(Boolean).join(' ')
  return (
    <a className={classes} {...rest}>
      {children}
    </a>
  )
}
