import { useId, useState, type ReactNode } from 'react'
import { Button } from '../ui'
import styles from './PublishChallengeButton.module.css'

export interface PublishChallengeButtonProps {
  taskCount: number
  onPublish: (planApproved: boolean) => void
  isLoading?: boolean
  disabled?: boolean
  className?: string
  footerLayout?: boolean
  secondaryAction?: ReactNode
  status?: ReactNode
  published?: boolean
}

export function PublishChallengeButton({
  taskCount,
  onPublish,
  isLoading = false,
  disabled = false,
  className,
  footerLayout = false,
  secondaryAction,
  status,
  published = false,
}: PublishChallengeButtonProps) {
  const [isPlanApproved, setIsPlanApproved] = useState(false)
  const [prevTaskCount, setPrevTaskCount] = useState(taskCount)

  if (prevTaskCount !== taskCount) {
    setPrevTaskCount(taskCount)
    if (isPlanApproved) {
      setIsPlanApproved(false)
    }
  }

  const checkboxId = useId()
  const hintId = `${checkboxId}-hint`
  const hasTasks = taskCount > 0
  const controlsDisabled = !hasTasks || Boolean(disabled) || Boolean(isLoading)
  const effectiveApproved = hasTasks && isPlanApproved
  const canPublish = effectiveApproved && !disabled && !isLoading
  const wrapperClassName = [styles.wrapper, footerLayout && styles.footerLayout, className].filter(Boolean).join(' ')

  const approval = (
      <div className={styles.approvalRow}>
        <input
          id={checkboxId}
          className={styles.checkbox}
          type="checkbox"
          checked={effectiveApproved}
          disabled={controlsDisabled}
          aria-describedby={!hasTasks ? hintId : undefined}
          onChange={event => setIsPlanApproved(event.target.checked)}
        />
        <label className={styles.label} htmlFor={checkboxId}>
          אני מאשרת את תוכנית המשימות ומוכנה לפרסם את האתגר
        </label>
      </div>
  )
  const hint = !hasTasks && (
    <span id={hintId} className={styles.hint} role="note">
      כדי לפרסם את האתגר, יש להוסיף לפחות משימה אחת לתוכנית.
    </span>
  )
  const publishButton = (
      <Button
        className={styles.button}
        type="button"
        variant="primary"
        disabled={!canPublish}
        loading={Boolean(isLoading)}
        aria-describedby={!hasTasks ? hintId : undefined}
        onClick={() => {
          if (canPublish) {
            onPublish(true)
          }
        }}
      >
        {footerLayout ? 'פרסום אתגר' : 'פרסם אתגר'}
      </Button>
  )

  return (
    <div className={wrapperClassName} dir="rtl">
      {!published && approval}
      {!published && hint}
      {footerLayout ? (
        <div className={styles.footerRow}>
          <div className={styles.footerStatus}>{status}</div>
          <div className={styles.footerActions}>
            {secondaryAction}
            {!published && publishButton}
          </div>
        </div>
      ) : publishButton}
    </div>
  )
}

export default PublishChallengeButton
