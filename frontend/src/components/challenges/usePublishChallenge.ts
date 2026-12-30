import { useRef, useState } from 'react'
import {
  publishChallenge,
  PublishChallengeError,
  type Challenge,
} from '../../services/publishChallengeService'

export interface UsePublishChallengeOptions {
  onChallengePublished?: (challenge: Challenge) => void
}

export function usePublishChallenge({
  onChallengePublished,
}: UsePublishChallengeOptions = {}) {
  const [isPublishing, setIsPublishing] = useState(false)
  const [publishedChallenge, setPublishedChallenge] =
    useState<Challenge | null>(null)
  const [error, setError] = useState<PublishChallengeError | null>(null)
  const [errorChallengeId, setErrorChallengeId] = useState<string | null>(null)
  const inFlight = useRef(false)

  async function publish(
    challengeId: string,
    planApproved: boolean
  ): Promise<Challenge | null> {
    if (inFlight.current) {
      return null
    }

    inFlight.current = true
    setIsPublishing(true)
    setError(null)
    setErrorChallengeId(null)

    try {
      let response
      try {
        response = await publishChallenge(challengeId, planApproved)
      } catch (caught: unknown) {
        const publishError =
          caught instanceof PublishChallengeError
            ? caught
            : new PublishChallengeError(
                caught instanceof Error && caught.message
                  ? caught.message
                  : 'אירעה שגיאה לא צפויה בעת פרסום האתגר',
                0
              )
        setError(publishError)
        setErrorChallengeId(challengeId)
        return null
      }

      setPublishedChallenge(response.challenge)
      setError(null)
      setErrorChallengeId(null)
      onChallengePublished?.(response.challenge)
      return response.challenge
    } finally {
      inFlight.current = false
      setIsPublishing(false)
    }
  }

  function reset(): void {
    setPublishedChallenge(null)
    setError(null)
    setErrorChallengeId(null)
  }

  function clearError(): void {
    setError(null)
    setErrorChallengeId(null)
  }

  return {
    isPublishing,
    publishedChallenge,
    error,
    errorChallengeId,
    validationErrors: error?.validationErrors ?? [],
    publish,
    clearError,
    reset,
  }
}
