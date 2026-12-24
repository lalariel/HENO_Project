import type { ReactNode } from 'react'
import authLandscape from '../../../assets/illustrations/auth-landscape.webp'
import styles from './AppBackground.module.css'

export type AppBackgroundVariant = 'auth' | 'workspace'

export interface AppBackgroundProps {
  children: ReactNode
  variant?: AppBackgroundVariant
  className?: string
}

export function AppBackground({
  children,
  variant = 'workspace',
  className,
}: AppBackgroundProps) {
  return (
    <div
      className={[
        styles.background,
        variant === 'auth' ? styles.auth : styles.workspace,
        className ?? '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <img
        className={styles.image}
        src={authLandscape}
        alt=""
        aria-hidden="true"
        draggable={false}
      />
      <div className={styles.content}>{children}</div>
    </div>
  )
}
