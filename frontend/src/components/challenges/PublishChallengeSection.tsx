import type { Challenge } from '../../services/publishChallengeService'
import { PublishChallengeButton } from './PublishChallengeButton'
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
  const {
    isPublishing,
    publishedChallenge,
    publish,
  } = usePublishChallenge({ onChallengePublished })
  const effectiveStatus =
    publishedChallenge?.id === challengeId
      ? publishedChallenge.status
      : challengeStatus
  const isPublished = effectiveStatus === 'published'

  // TODO (AB#113): Render accessible Hebrew success and error feedback banners from publishedChallenge, error, and validationErrors.

  return (
    <PublishChallengeButton
      taskCount={taskCount}
      isLoading={isPublishing}
      disabled={Boolean(disabled) || isPublished}
      className={className}
      onPublish={planApproved => {
        void publish(challengeId, planApproved)
      }}
    />
  )
}

export default PublishChallengeSection
