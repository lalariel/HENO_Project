import type { ChallengeCardData } from '../components/challenges/ChallengeCard'
import { getSession } from './authService'

const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:8000'

export type Challenge = ChallengeCardData & { status: string }

export interface PublishChallengePayload {
  plan_approved: boolean
}

export interface PublishChallengeResponse {
  message: string
  challenge: Challenge
}

export class PublishChallengeError extends Error {
  readonly status: number
  readonly validationErrors: string[]
  readonly code?: string

  constructor(
    message: string,
    status: number,
    validationErrors: string[] = [],
    code?: string
  ) {
    super(message)
    this.name = 'PublishChallengeError'
    this.status = status
    this.validationErrors = validationErrors
    this.code = code
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isChallenge(value: unknown): value is Challenge {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.status === 'string'
  )
}

function fallbackMessage(status: number): string {
  return `Unable to publish challenge (HTTP ${status})`
}

function parseErrorBody(
  body: unknown,
  status: number
): PublishChallengeError {
  const fallback = fallbackMessage(status)

  if (!isRecord(body) || !('detail' in body)) {
    return new PublishChallengeError(fallback, status)
  }

  const detail = body.detail
  if (typeof detail === 'string') {
    return new PublishChallengeError(detail, status)
  }

  if (Array.isArray(detail)) {
    const validationErrors = detail
      .filter(isRecord)
      .map(item => item.msg)
      .filter((message): message is string => typeof message === 'string')

    return new PublishChallengeError(
      validationErrors.length > 0 ? validationErrors.join('; ') : fallback,
      status,
      validationErrors
    )
  }

  if (isRecord(detail)) {
    const validationErrors = Array.isArray(detail.errors)
      ? detail.errors.filter(
          (message): message is string => typeof message === 'string'
        )
      : []
    const message =
      typeof detail.message === 'string' ? detail.message : fallback

    return new PublishChallengeError(
      message,
      status,
      validationErrors,
      typeof detail.code === 'string' ? detail.code : undefined
    )
  }

  return new PublishChallengeError(fallback, status)
}

export async function publishChallenge(
  challengeId: string,
  planApproved: boolean
): Promise<PublishChallengeResponse> {
  const session = await getSession()
  const token = session?.access_token

  if (!token) {
    throw new PublishChallengeError(
      'יש להתחבר למערכת לפני פרסום אתגר',
      401
    )
  }

  let response: Response
  try {
    const payload: PublishChallengePayload = {
      plan_approved: planApproved,
    }

    response = await fetch(
      `${API_URL}/challenges/${encodeURIComponent(challengeId)}/publish`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      }
    )
  } catch {
    throw new PublishChallengeError(
      'לא ניתן להתחבר לשרת. בדקי את החיבור ונסי שוב',
      0
    )
  }

  if (!response.ok) {
    let body: unknown
    try {
      const text = await response.text()
      body = text ? JSON.parse(text) : undefined
    } catch {
      throw new PublishChallengeError(
        fallbackMessage(response.status),
        response.status
      )
    }

    throw parseErrorBody(body, response.status)
  }

  let body: unknown
  try {
    body = await response.json()
  } catch {
    throw new PublishChallengeError(
      'The server returned an invalid publish response',
      response.status
    )
  }

  if (
    !isRecord(body) ||
    typeof body.message !== 'string' ||
    !isChallenge(body.challenge)
  ) {
    throw new PublishChallengeError(
      'The server returned an invalid publish response',
      response.status
    )
  }

  return {
    message: body.message,
    challenge: body.challenge,
  }
}
