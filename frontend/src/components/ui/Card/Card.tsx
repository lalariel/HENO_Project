import {
  forwardRef,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
  useId,
} from 'react'
import styles from './Card.module.css'

export type CardVariant =
  | 'default'
  | 'elevated'
  | 'outlined'
  | 'glass'
  | 'auth'

export type CardPadding = 'sm' | 'md' | 'lg'

export type CardElement = 'div' | 'section' | 'article' | 'aside'

export interface CardProps
  extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  children: ReactNode
  title?: ReactNode
  description?: ReactNode
  header?: ReactNode
  footer?: ReactNode
  actions?: ReactNode
  variant?: CardVariant
  padding?: CardPadding
  as?: CardElement
}

const variantClassNames: Record<CardVariant, string> = {
  default: styles.default,
  elevated: styles.elevated,
  outlined: styles.outlined,
  glass: styles.glass,
  auth: styles.auth,
}

const paddingClassNames: Record<CardPadding, string> = {
  sm: styles.paddingSmall,
  md: styles.paddingMedium,
  lg: styles.paddingLarge,
}

export const Card = forwardRef<HTMLElement, CardProps>(
  (
    {
      children,
      title,
      description,
      header,
      footer,
      actions,
      variant = 'default',
      padding = 'md',
      as = 'section',
      className,
      'aria-labelledby': ariaLabelledBy,
      ...cardProps
    },
    ref,
  ) => {
    const Component = as
    const generatedTitleId = useId()
    const titleId = ariaLabelledBy ?? generatedTitleId
    const classes = [
      styles.card,
      variantClassNames[variant],
      paddingClassNames[padding],
      className ?? '',
    ]
      .filter(Boolean)
      .join(' ')
    const hasHeader = Boolean(header || title || description || actions)

    return (
      <Component
        {...cardProps}
        ref={ref as Ref<HTMLDivElement>}
        className={classes}
        aria-labelledby={
          ariaLabelledBy ?? (title ? titleId : undefined)
        }
      >
        {hasHeader ? (
          <div className={styles.headerRow}>
            <div className={styles.headerContent}>
              {header ?? (
                <>
                  {title ? (
                    <h2 id={titleId} className={styles.title}>
                      {title}
                    </h2>
                  ) : null}
                  {description ? (
                    <p className={styles.description}>{description}</p>
                  ) : null}
                </>
              )}
            </div>
            {actions ? (
              <div className={styles.actions}>{actions}</div>
            ) : null}
          </div>
        ) : null}

        <div className={styles.body}>{children}</div>

        {footer ? (
          <footer className={styles.footer}>{footer}</footer>
        ) : null}
      </Component>
    )
  },
)

Card.displayName = 'Card'
