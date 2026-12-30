import {
  useEffect,
  useLayoutEffect,
  useId,
  useRef,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import { Button } from '../Button'
import styles from './Modal.module.css'

export interface ModalProps {
  open: boolean
  title: string
  children: ReactNode
  onClose: () => void
  footer?: ReactNode
  size?: 'default' | 'compact' | 'wide'
  scope?: 'viewport' | 'content'
}

export function Modal({
  open,
  title,
  children,
  onClose,
  footer,
  size = 'default',
  scope = 'viewport',
}: ModalProps) {
  const titleId = useId()
  const dialogRef = useRef<HTMLDivElement>(null)
  const backdropRef = useRef<HTMLDivElement>(null)
  const contentRoot = open && scope === 'content'
    ? document.querySelector<HTMLElement>('[data-app-modal-root]')
    : null
  const card = contentRoot?.parentElement?.querySelector<HTMLElement>('[data-modal-card]') ?? null

  // Read the actual outer card, not the entire workspace. Track its live
  // rectangle while open, including sidebar animations and mobile resizing.
  useLayoutEffect(() => {
    if (!open || !card) return
    let frame = 0
    let previous = ''
    const update = () => {
      const layer = backdropRef.current
      if (!layer || !card.isConnected) return
      const rect = card.getBoundingClientRect()
      const radius = getComputedStyle(card).borderRadius
      const signature = [rect.top, rect.left, rect.width, rect.height, radius].join('|')
      if (signature !== previous) {
        previous = signature
        Object.assign(layer.style, {
          top: `${rect.top}px`,
          left: `${rect.left}px`,
          width: `${rect.width}px`,
          height: `${rect.height}px`,
          borderRadius: radius,
        })
      }
      frame = requestAnimationFrame(update)
    }
    update()
    return () => cancelAnimationFrame(frame)
  }, [open, card])

  useEffect(() => {
    if (!open) {
      return
    }

    const previous = document.activeElement as HTMLElement | null
    const background = contentRoot?.parentElement?.querySelector<HTMLElement>('[data-app-modal-background]')
    const previousInert = background?.inert
    const previousOverflow = document.body.style.overflow
    if (background) background.inert = true
    dialogRef.current?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }

      if (event.key === 'Tab' && !contentRoot) {
        const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        )

        if (!focusable?.length) return

        const first = focusable[0]
        const last = focusable[focusable.length - 1]

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }

    document.addEventListener('keydown', onKeyDown)
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      if (background) background.inert = previousInert ?? false
      if (previous?.isConnected && document.activeElement !== previous) previous.focus()
    }
  }, [open, onClose, contentRoot])

  if (!open) {
    return null
  }

  return createPortal(
    <div ref={backdropRef}
      className={[styles.backdrop, contentRoot && styles.contentBackdrop, card && styles.cardBackdrop].filter(Boolean).join(' ')}
      onMouseDown={onClose}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal={contentRoot ? undefined : true}
        aria-labelledby={titleId}
        tabIndex={-1}
        className={[styles.dialog, size === 'compact' && styles.compact, size === 'wide' && styles.wide].filter(Boolean).join(' ')}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className={styles.header}>
          <h2 id={titleId}>{title}</h2>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className={styles.closeButton}
            aria-label="סגירת חלון"
            onClick={onClose}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </Button>
        </div>
        <div className={styles.body}>{children}</div>
        {footer ? <div className={styles.footer}>{footer}</div> : null}
      </div>
    </div>,
    contentRoot ?? document.body,
  )
}
