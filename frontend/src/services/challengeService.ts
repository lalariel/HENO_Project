
import type {
  ChallengeCreate,
  ChallengeFormData,
  SavedChallenge,
} from '../types/challenge'

import type { ManualTaskData } from '../types/task'
import { challengeEndDate } from '../utils/challengeDates'
import { toTaskPayload } from '../utils/taskApiMapping'
import { getSession } from './authService'

const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:8000'

export class ChallengeApiError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ChallengeApiError'
    this.status = status
  }
}

export function buildChallengePayload(
  form: ChallengeFormData,
  tasks: readonly ManualTaskData[] = []
): ChallengeCreate {
  return {
    tasks: tasks.map(toTaskPayload),
    name: form.name.trim(),
    description: form.description.trim(),
    goal: form.goal.trim(),
    category: form.category.trim(),
    duration_days: Number(form.duration_days),

    task_frequency: form.task_frequency || null,
    start_date: form.start_date || null,
    end_date: challengeEndDate(form.start_date, form.duration_days) || null,

    tags: form.tags
      .split(',')
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0),

    challenge_type: form.challenge_type,

    min_participants:
      form.challenge_type !== 'private' &&
      form.min_participants
        ? Number(form.min_participants)
        : null,

    max_participants:
      form.challenge_type !== 'private' &&
      form.max_participants
        ? Number(form.max_participants)
        : null,
  }
}

function getErrorMessage(status: number): string {
  switch (status) {
    case 401:
      return 'יש להתחבר למערכת לפני יצירת אתגר'

    case 403:
      return 'אין לך הרשאה לבצע פעולה זו'

    case 409:
      return 'קיימת התנגשות עם נתונים קיימים במערכת'

    case 422:
      return 'הנתונים שהוזנו אינם תקינים'

    case 500:
      return 'אירעה שגיאה פנימית בשרת'

    case 503:
      return 'השירות אינו זמין כרגע. נסי שוב מאוחר יותר'

    default:
      return 'אירעה שגיאה ביצירת האתגר'
  }
}

export async function createChallenge(
  payload: ChallengeCreate
): Promise<SavedChallenge> {
  const session = await getSession()
  const token = session?.access_token

  if (!token) {
    throw new ChallengeApiError(
      'יש להתחבר למערכת לפני יצירת אתגר',
      401
    )
  }

  let response: Response

  try {
    response = await fetch(`${API_URL}/challenges`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    })
  } catch {
    throw new ChallengeApiError(
      'לא ניתן להתחבר לשרת. בדקי את החיבור ונסי שוב',
      0
    )
  }

  if (!response.ok) {
    throw new ChallengeApiError(
      getErrorMessage(response.status),
      response.status
    )
  }

  const saved = await response.json().catch(() => null) as SavedChallenge | null
  if (!saved || typeof saved.id !== 'string' || typeof saved.name !== 'string' ||
      saved.status !== 'draft' || saved.duration_days !== payload.duration_days ||
      !Array.isArray(saved.tasks) || saved.tasks.length !== (payload.tasks?.length ?? 0) ||
      saved.tasks.some(task => !task || typeof task.id !== 'string' || task.challenge_id !== saved.id)) {
    throw new ChallengeApiError(
      'לא ניתן לאמת את השמירה. בדקי באתגרים שלי לפני ניסיון נוסף.',
      response.status
    )
  }
  return saved
}
