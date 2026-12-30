import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Tooltip } from '../Tooltip'
import styles from './IconActionButton.module.css'

interface IconActionButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'type'> {
  label: string
  children: ReactNode
  tone?: 'primary' | 'danger'
}

export function IconActionButton({ label, children, tone = 'primary', className, ...props }: IconActionButtonProps) {
  return (
    <Tooltip label={label} position="top" disabled={props.disabled}>
      <button {...props} type="button" aria-label={props['aria-label'] ?? label}
        className={[styles.button, tone === 'danger' && styles.danger, className].filter(Boolean).join(' ')}>
        {children}
      </button>
    </Tooltip>
  )
}
