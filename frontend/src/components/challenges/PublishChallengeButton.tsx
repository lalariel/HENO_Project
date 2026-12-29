import { useId, useState } from 'react'
import { Button } from '../ui'
import styles from './PublishChallengeButton.module.css'

export interface PublishChallengeButtonProps {
  taskCount: number
  onPublish: (planApproved: boolean) => void
  isLoading?: boolean
  disabled?: boolean
  className?: string
}

export function PublishChallengeButton({
  taskCount,
  onPublish,
  isLoading = false,
  disabled = false,
  className,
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
  const wrapperClassName = [styles.wrapper, className].filter(Boolean).join(' ')

  return (
    <div className={wrapperClassName} dir="rtl">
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
      {!hasTasks && (
        <span id={hintId} className={styles.hint} role="note">
          כדי לפרסם את האתגר, יש להוסיף לפחות משימה אחת לתוכנית.
        </span>
      )}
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
        פרסם אתגר
      </Button>
    </div>
  )
}

export default PublishChallengeButton
