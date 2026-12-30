import type { ReactNode } from 'react'
import styles from './ValidationMessage.module.css'

export function ValidationMessage({ children }: { children: ReactNode }) {
  return (
    <p className={styles.message} role="alert">
      <svg className={styles.icon} viewBox="0 0 20 20" aria-hidden="true"
        fill="none" stroke="currentColor" strokeWidth="1.7">
        <circle cx="10" cy="10" r="8.5" />
        <path d="M10 5v6m0 2v2" />
      </svg>
      <span>{children}</span>
    </p>
  )
}
