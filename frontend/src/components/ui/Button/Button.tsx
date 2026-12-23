import {
  forwardRef,
  type ButtonHTMLAttributes,
  type ReactNode,
} from 'react'
import styles from './Button.module.css'

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'danger'
  | 'link'

export type ButtonSize = 'sm' | 'md' | 'lg'

export interface ButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  children: ReactNode
  variant?: ButtonVariant
  size?: ButtonSize
  type?: 'button' | 'submit' | 'reset'
  loading?: boolean
  fullWidth?: boolean
  startIcon?: ReactNode
  endIcon?: ReactNode
}

const variantClassNames: Record<ButtonVariant, string> = {
  primary: styles.primary,
  secondary: styles.secondary,
  outline: styles.outline,
  ghost: styles.ghost,
  danger: styles.danger,
  link: styles.link,
}

const sizeClassNames: Record<ButtonSize, string> = {
  sm: styles.small,
  md: styles.medium,
  lg: styles.large,
}

function LoadingIndicator() {
  return (
    <span className={styles.loadingIndicator} role="status" aria-label="טוען">
      <svg
        className={styles.loadingSvg}
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <circle
          className={styles.loadingRingOuter}
          cx="12"
          cy="12"
          r="8"
          fill="none"
          strokeWidth="2.5"
          strokeDasharray="34 16"
        />
        <circle
          className={styles.loadingRingInner}
          cx="12"
          cy="12"
          r="4"
          fill="none"
          strokeWidth="2"
          strokeDasharray="14 11"
        />
      </svg>
    </span>
  )
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      type = 'button',
      disabled = false,
      loading = false,
      fullWidth = false,
      startIcon,
      endIcon,
      className,
      ...buttonProps
    },
    ref,
  ) => {
    const classes = [
      styles.button,
      variantClassNames[variant],
      sizeClassNames[size],
      fullWidth ? styles.fullWidth : '',
      loading ? styles.loading : '',
      className ?? '',
    ]
      .filter(Boolean)
      .join(' ')

    return (
      <button
        {...buttonProps}
        ref={ref}
        type={type}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        className={classes}
      >
        {loading ? (
          <LoadingIndicator />
        ) : (
          <>
            {startIcon ? (
              <span className={styles.icon} aria-hidden="true">
                {startIcon}
              </span>
            ) : null}
            <span className={styles.label}>{children}</span>
            {endIcon ? (
              <span className={styles.icon} aria-hidden="true">
                {endIcon}
              </span>
            ) : null}
          </>
        )}
      </button>
    )
  },
)

Button.displayName = 'Button'
