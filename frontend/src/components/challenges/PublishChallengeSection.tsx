import { useState } from 'react'
import type { Challenge } from '../../services/publishChallengeService'
import { PublishChallengeButton } from './PublishChallengeButton'
import { getPublishErrorFeedback } from './publishFeedback'
import styles from './PublishChallengeSection.module.css'
import { usePublishChallenge } from './usePublishChallenge'

export interface PublishChallengeSectionProps {
  challengeId: string
  challengeStatus: string
  taskCount: number
  onChallengePublished?: (challenge: Challenge) => void
  disabled?: boolean
  className?: string
}

export function PublishChallengeSection({
  challengeId,
  challengeStatus,
  taskCount,
  onChallengePublished,
  disabled,
  className,
}: PublishChallengeSectionProps) {
  const [prevChallengeId, setPrevChallengeId] = useState(challengeId)
  const [dismissedSuccessId, setDismissedSuccessId] = useState<string | null>(
    null
  )
  const {
    isPublishing,
    publishedChallenge,
    error,
    errorChallengeId,
    validationErrors,
    publish,
    clearError,
  } = usePublishChallenge({ onChallengePublished })
  if (prevChallengeId !== challengeId) {
    setPrevChallengeId(challengeId)
    setDismissedSuccessId(null)
    clearError()
  }

  const effectiveStatus =
    publishedChallenge?.id === challengeId
      ? publishedChallenge.status
      : challengeStatus
  const isPublished = effectiveStatus === 'published'
  const activeError =
    error !== null && errorChallengeId === challengeId ? error : null
  const errorFeedback = activeError
    ? getPublishErrorFeedback(activeError)
    : null
  const activeValidationErrors = activeError ? validationErrors : []
  const showSuccess =
    publishedChallenge?.id === challengeId &&
    dismissedSuccessId !== challengeId

  return (
    <div className={styles.section}>
      {showSuccess && publishedChallenge && (
        <div
          className={`${styles.banner} ${styles.success}`}
          role="status"
          aria-live="polite"
        >
          <div className={styles.content}>
            <p className={styles.message}>
              האתגר "{publishedChallenge.name}" פורסם בהצלחה.
            </p>
          </div>
          <button
            className={styles.dismiss}
            type="button"
            aria-label="סגירת הודעת הצלחה"
            onClick={() => setDismissedSuccessId(challengeId)}
          >
            ×
          </button>
        </div>
      )}
      {activeError && errorFeedback && (
        <div
          className={`${styles.banner} ${styles.error}`}
          role="alert"
          aria-live="assertive"
        >
          <div className={styles.content}>
            <p className={styles.message}>{errorFeedback.message}</p>
            {errorFeedback.validationItems.length > 0 &&
              activeValidationErrors.length > 0 && (
                <ul className={styles.validationList}>
                  {errorFeedback.validationItems.map(item => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
          </div>
          <button
            className={styles.dismiss}
            type="button"
            aria-label="סגירת הודעת שגיאה"
            onClick={clearError}
          >
            ×
          </button>
        </div>
      )}
      <PublishChallengeButton
        taskCount={taskCount}
        isLoading={isPublishing}
        disabled={Boolean(disabled) || isPublished}
        className={className}
        onPublish={planApproved => {
          void publish(challengeId, planApproved)
        }}
      />
    </div>
  )
}

export default PublishChallengeSection
