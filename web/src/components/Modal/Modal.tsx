import { useEffect, useId, useLayoutEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { IconButton } from '../IconButton/IconButton'
import './Modal.css'

export interface ModalProps {
  /** Controlled: the modal shows while `open` is true. */
  open: boolean
  /**
   * Called when the person asks to close it: the close button, Escape, or a click on the backdrop.
   * Set `open` to false here; the modal does not close itself.
   */
  onClose: () => void
  /** Figma `Title`. Rendered as an `h2` and used as the dialog's accessible name. */
  title: ReactNode
  /** Figma `Description` (`Show description`). Read out with the title when the modal opens. */
  description?: ReactNode
  /** Figma `Content` slot: a form, a list, any content. */
  children?: ReactNode
  /** Figma `Actions` (`Show actions`): one or two Buttons, the primary last. */
  actions?: ReactNode
  /**
   * Accessible name of the close Icon Button (`Show close button`). Pass a translated "Close".
   * Leave it out to hide the button: then the modal is closed with an action or Escape.
   */
  closeLabel?: string
  /** A click on the backdrop calls `onClose`. Turn off when closing would lose what the person typed. */
  dismissOnBackdrop?: boolean
  className?: string
}

/**
 * A modal dialog built on the native `<dialog>` element and `showModal()`, so the browser provides the
 * focus trap, the inert page behind it, Escape and the top layer. Focus moves to the first focusable
 * element inside, or to the one marked `data-autofocus` (for example the field in a password modal),
 * and returns to the opener when it closes. The content is rendered only while the modal is open, so a closed modal
 * runs no effects and loads no images, and each opening starts fresh.
 * iOS has no DS modal: use the native `.sheet` (see docs/ios.md).
 */
export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  actions,
  closeLabel,
  dismissOnBackdrop = true,
  className,
}: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null)
  // The latest onClose, for the native listener and handlers, without re-adding the listener each render.
  const onCloseRef = useRef(onClose)
  useLayoutEffect(() => {
    onCloseRef.current = onClose
  })
  const id = useId()
  // Whether the current press started on the backdrop. A text selection dragged out of a field ends with a click on
  // the dialog itself, which must not close it; so does a press on the backdrop released inside.
  const pressedOnBackdrop = useRef(false)
  const onBackdrop = (event: { clientX: number; clientY: number }) => {
    const box = ref.current?.getBoundingClientRect()
    if (!box) return false
    const { clientX: x, clientY: y } = event
    return x < box.left || x > box.right || y < box.top || y > box.bottom
  }

  // Before paint, so the dialog never shows a frame with its content gone, or its content before it is open.
  useLayoutEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      // showModal() focuses the first focusable element. React's autoFocus runs before the dialog opens,
      // so it is lost; mark the element to focus with data-autofocus instead.
      dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus()
    } else if (!open && dialog.open) dialog.close()
  }, [open])

  // Escape fires `cancel`. Keep the dialog open and let the owner decide, so `open` stays the only source of truth.
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    const cancel = (event: Event) => {
      event.preventDefault()
      onCloseRef.current()
    }
    dialog.addEventListener('cancel', cancel)
    return () => dialog.removeEventListener('cancel', cancel)
  }, [])

  const classes = ['modal', className].filter(Boolean).join(' ')
  return (
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- a click on the backdrop; the keyboard has Escape (above) and the close button
    <dialog
      ref={ref}
      className={classes}
      aria-labelledby={`${id}-title`}
      aria-describedby={description ? `${id}-description` : undefined}
      onPointerDown={(event) => {
        pressedOnBackdrop.current = event.target === ref.current && onBackdrop(event)
      }}
      onClick={(event) => {
        // Close only when the press and the release were both outside the dialog's box, on the backdrop.
        // A keyboard click (Enter or Space on a button inside) reports 0, 0 and never started on the backdrop.
        if (dismissOnBackdrop && pressedOnBackdrop.current && event.target === ref.current && onBackdrop(event)) {
          onCloseRef.current()
        }
        pressedOnBackdrop.current = false
      }}
    >
      {open && (
        <div className="modal__surface">
          <div className="modal__header">
            <div className="modal__text">
              <h2 id={`${id}-title`} className="modal__title text-title-3 text-emphasized">
                {title}
              </h2>
              {description && (
                <p id={`${id}-description`} className="modal__description text-body-1">
                  {description}
                </p>
              )}
            </div>
            {closeLabel && (
              <IconButton
                className="modal__close"
                icon="close"
                aria-label={closeLabel}
                variant="tertiary"
                size="small"
                iconSize="medium"
                onClick={() => onCloseRef.current()}
              />
            )}
          </div>
          {children && <div className="modal__content">{children}</div>}
          {actions && <div className="modal__actions">{actions}</div>}
        </div>
      )}
    </dialog>
  )
}
