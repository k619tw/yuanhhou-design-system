import { useId } from 'react'
import type { ComponentPropsWithRef, ReactNode } from 'react'
import { Icon } from '../Icon/Icon'
import './Input.css'

export interface InputProps extends Omit<ComponentPropsWithRef<'input'>, 'size'> {
  /** Visible label. Without one, give the field an `aria-label`. */
  label?: string
  /** Helper text under the field, or the error message when `invalid`. Read with the field when it gets focus. */
  helper?: string
  /** Error state: red outline, `aria-invalid`. Keep `helper` as the error message. */
  invalid?: boolean
  /** Medium 40px, Large 48px. */
  size?: 'medium' | 'large'
  /** Material Symbols name. Display only. */
  leadingIcon?: string
  /** Interactive trailing control (an IconButton with aria-label, e.g. clear). */
  trailingAction?: ReactNode
}

/**
 * Focus is `:focus-within`, Disabled is `disabled`. `ref` reaches the `<input>`, so a form can move focus to the first
 * invalid field on submit: the screen reader then reads its label, its invalid state and the error in `helper`.
 */
export function Input({
  label,
  helper,
  invalid,
  size = 'medium',
  leadingIcon,
  trailingAction,
  className,
  id,
  'aria-describedby': describedBy,
  ...rest
}: InputProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  const helperId = `${inputId}-helper`
  const classes = ['input', `input--${size}`, invalid && 'input--invalid', className]
    .filter(Boolean)
    .join(' ')
  return (
    <div className={classes}>
      {label && (
        <label className="input__label text-body-2 text-emphasized" htmlFor={inputId}>
          {label}
        </label>
      )}
      <div className="input__field">
        {leadingIcon && <Icon name={leadingIcon} className="input__leading" />}
        <input
          id={inputId}
          className="input__control"
          aria-invalid={invalid || undefined}
          // The helper (or error) first, then anything the app describes the field with.
          aria-describedby={[helper && helperId, describedBy].filter(Boolean).join(' ') || undefined}
          {...rest}
        />
        {trailingAction && <div className="input__trailing">{trailingAction}</div>}
      </div>
      {helper && (
        <p id={helperId} className="input__helper text-caption-1">
          {helper}
        </p>
      )}
    </div>
  )
}
