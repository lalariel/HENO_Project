
import type { ChallengeFormData } from '../types/challenge'
import { challengeCategories } from '../types/challengeCategories'
import { challengeEndDate, dateOnChallengeDay } from './challengeDates'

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

  if (!challengeCategories.some(category => category === form.category)) {
    errors.category = 'יש לבחור קטגוריה'
  }

  if (!isPositiveInteger(form.duration_days)) {
    errors.duration_days =
      'משך האתגר חייב להיות מספר שלם וחיובי'
  }

  if (!dateOnChallengeDay(form.start_date, 1)) {
    errors.start_date = 'יש לבחור תאריך התחלה תקין'
  } else if (!errors.duration_days && !challengeEndDate(form.start_date, form.duration_days)) {
    errors.duration_days = 'משך האתגר חורג מטווח התאריכים הנתמך'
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
