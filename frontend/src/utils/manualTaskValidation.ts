import type {
  ManualTaskFormData,
  ManualTaskData,
} from '../types/task'

export type ManualTaskErrors = Partial<
  Record<keyof ManualTaskFormData, string>
>

interface ChallengeContext {
  durationDays?: number
}

const parsePositiveInteger = (value: string) => {
  const parsed = Number(value)
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null
}

export function validateManualTask(
  form: ManualTaskFormData,
  challenge: ChallengeContext,
): ManualTaskErrors {
  const errors: ManualTaskErrors = {}

  if (!form.title.trim()) {
    errors.title = 'כותרת המשימה חובה'
  }

  if (form.kind === 'quantitative') {
    if (!form.unit.trim()) {
      errors.unit = 'יחידת מדידה חובה'
    }
    if (form.target !== '') {
      const target = Number(form.target)
      if (!Number.isFinite(target) || target < 0) {
        errors.target = 'היעד חייב להיות מספר לא שלילי'
      }
    }
  }

  if (form.frequency === 'weekly') {
    const times = parsePositiveInteger(form.timesPerWeek)
    if (!times || times > 7) {
      errors.timesPerWeek = 'מספר הביצועים השבועי חייב להיות בין 1 ל-7'
    }
  }

  if (form.frequency === 'challenge') {
    const times = parsePositiveInteger(form.timesDuringChallenge)
    const duration = challenge.durationDays
    const start = form.startTiming === 'specificDay' ? parsePositiveInteger(form.specificDay) :
      form.startTiming === 'specificWeek' ? ((parsePositiveInteger(form.specificWeek) ?? 1) - 1) * 7 + 1 : 1
    const available = duration && start ? Math.max(0, duration - start + 1) : undefined
    if (!times) {
      errors.timesDuringChallenge = 'מספר הביצועים חייב להיות מספר חיובי'
    } else if (available !== undefined && times > available) {
      errors.timesDuringChallenge =
        'מספר הביצועים לא יכול להיות גדול ממספר הימים שנותרו למשימה'
    }
  }

  if (form.frequency === 'once' || form.startTiming === 'specificDay') {
    const day = parsePositiveInteger(form.specificDay)
    if (!day || (challenge.durationDays && day > challenge.durationDays)) {
      errors.specificDay = 'יש להזין יום תקין בתוך תקופת האתגר'
    }
  }

  if (form.startTiming === 'specificWeek') {
    const week = parsePositiveInteger(form.specificWeek)
    const duration = challenge.durationDays
    const maxWeek = duration ? Math.ceil(duration / 7) : null
    if (!week) {
      errors.specificWeek = 'מספר השבוע חייב להיות חיובי ובטווח משך האתגר'
    } else if (maxWeek && week > maxWeek) {
      errors.specificWeek = 'מספר השבוע לא יכול להיות גדול ממשך האתגר'
    }
  }

  return errors
}

export function buildManualTask(form: ManualTaskFormData): ManualTaskData {
  const task: ManualTaskData = {
    kind: form.kind,
    title: form.title.trim(),
    description: form.description.trim(),
    frequency: form.frequency,
    startTiming: form.frequency === 'once' ? 'specificDay' : form.startTiming,
  }

  if (form.kind === 'quantitative') {
    task.unit = form.unit.trim()
    if (form.target !== '') {
      task.target = Number(form.target)
    }
  }

  if (form.frequency === 'weekly') {
    task.timesPerWeek = Number(form.timesPerWeek)
  }
  if (form.frequency === 'challenge') {
    task.timesDuringChallenge = Number(form.timesDuringChallenge)
  }
  if (form.frequency === 'once' || form.startTiming === 'specificDay') {
    task.specificDay = Number(form.specificDay)
  }
  if (form.frequency !== 'once' && form.startTiming === 'specificWeek') {
    task.specificWeek = Number(form.specificWeek)
  }

  return task
}

export function manualTaskToForm(task: ManualTaskData): ManualTaskFormData {
  return {
    kind: task.kind, title: task.title, description: task.description,
    unit: task.unit ?? '', target: task.target?.toString() ?? '',
    frequency: task.frequency, timesPerWeek: task.timesPerWeek?.toString() ?? '',
    timesDuringChallenge: task.timesDuringChallenge?.toString() ?? '',
    startTiming: task.startTiming, specificDay: task.specificDay?.toString() ?? '',
    specificWeek: task.specificWeek?.toString() ?? '',
  }
}
