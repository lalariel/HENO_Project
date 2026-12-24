import type { ReactNode } from 'react'
import { AppBackground } from '../AppBackground'
import styles from './AuthLayout.module.css'

export interface AuthLayoutProps {
  children: ReactNode
  className?: string
}

export function AuthLayout({
  children,
  className,
}: AuthLayoutProps) {
  return (
    <AppBackground variant="auth" className={styles.background}>
      <main
        className={[styles.layout, className ?? '']
          .filter(Boolean)
          .join(' ')}
        dir="rtl"
      >
        <div className={styles.cardArea}>{children}</div>
      </main>
    </AppBackground>
  )
}
