
import type { ChallengeFormData } from '../types/challenge'

export type ChallengeErrors = Partial<
  Record<keyof ChallengeFormData, string>
>

function isPositiveInteger(value: string): boolean {
  const number = Number(value)
  return Number.isInteger(number) && number > 0
}

export function validateChallenge(
  form: ChallengeFormData
): ChallengeErrors {
  const errors: ChallengeErrors = {}

  if (!form.name.trim()) {
    errors.name = 'יש להזין שם לאתגר'
  }

  if (!form.description.trim()) {
    errors.description = 'יש להזין תיאור לאתגר'
  }

  if (!form.goal.trim()) {
    errors.goal = 'יש להזין מטרה לאתגר'
  }

  if (!form.category.trim()) {
    errors.category = 'יש לבחור קטגוריה'
  }

  if (!isPositiveInteger(form.duration_days)) {
    errors.duration_days =
      'משך האתגר חייב להיות מספר שלם וחיובי'
  }

  if (
    form.start_date &&
    form.end_date &&
    form.end_date < form.start_date
  ) {
    errors.end_date =
      'תאריך הסיום אינו יכול להיות לפני תאריך ההתחלה'
  }

  if (form.challenge_type !== 'private') {
    if (
      form.min_participants &&
      !isPositiveInteger(form.min_participants)
    ) {
      errors.min_participants =
        'מינימום המשתתפים חייב להיות מספר שלם וחיובי'
    }

    if (
      form.max_participants &&
      !isPositiveInteger(form.max_participants)
    ) {
      errors.max_participants =
        'מקסימום המשתתפים חייב להיות מספר שלם וחיובי'
    }

    if (
      form.min_participants &&
      form.max_participants &&
      !errors.min_participants &&
      !errors.max_participants &&
      Number(form.min_participants) >
        Number(form.max_participants)
    ) {
      errors.max_participants =
        'מקסימום המשתתפים חייב להיות גדול או שווה למינימום'
    }
  }

  return errors
}
