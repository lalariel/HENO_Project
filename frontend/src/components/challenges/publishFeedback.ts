import { PublishChallengeError } from '../../services/publishChallengeService'

const validationHeading =
  'לא ניתן לפרסם את האתגר. יש לתקן את הפרטים הבאים:'

const exactMessages: Record<string, string> = {
  'Challenge not found': 'האתגר לא נמצא.',
  'Permission denied': 'אין לך הרשאה לפרסם את האתגר הזה.',
  'Challenge is already published': 'האתגר כבר פורסם.',
  'Only draft challenges can be published':
    'אפשר לפרסם רק אתגר שנמצא בטיוטה.',
  'Challenge status changed before publishing could complete':
    'מצב האתגר השתנה לפני סיום הפרסום. רענני את העמוד ונסי שוב.',
  'Challenge conflicts with existing data':
    'קיימת התנגשות עם נתונים קיימים במערכת.',
  'Invalid challenge data': 'נתוני האתגר אינם תקינים.',
  'Tasks storage is not available yet':
    'אחסון המשימות עדיין לא זמין. נסי שוב מאוחר יותר.',
  'Database service unavailable':
    'שירות מסד הנתונים אינו זמין כרגע. נסי שוב מאוחר יותר.',
  'Database operation failed':
    'אירעה שגיאה בעבודה מול מסד הנתונים. נסי שוב.',
  'Failed to publish challenge': 'לא ניתן היה לפרסם את האתגר. נסי שוב.',
  'Task plan validation failed': validationHeading,
  'Task plan must be approved before publishing':
    'יש לאשר את תוכנית המשימות לפני הפרסום.',
  'At least one task is required before publishing':
    'יש להוסיף לפחות משימה אחת לפני הפרסום.',
}

const numberedTaskMessages: Array<[RegExp, (taskNumber: string) => string]> = [
  [/^Task #(\d+) has an invalid format$/, n => `למשימה #${n} יש מבנה לא תקין.`],
  [/^Task #(\d+) is missing a title$/, n => `למשימה #${n} חסרה כותרת.`],
  [
    /^Task #(\d+) must specify exactly one of day number or week number$/,
    n => `במשימה #${n} יש לבחור מספר יום או מספר שבוע (אחד מהם בלבד).`,
  ],
  [/^Task #(\d+) has an invalid day number$/, n => `מספר היום במשימה #${n} אינו תקין.`],
  [
    /^Task #(\d+) day number exceeds the challenge duration$/,
    n => `מספר היום במשימה #${n} חורג ממשך האתגר.`,
  ],
  [/^Task #(\d+) has an invalid week number$/, n => `מספר השבוע במשימה #${n} אינו תקין.`],
  [
    /^Task #(\d+) week number exceeds the challenge duration$/,
    n => `מספר השבוע במשימה #${n} חורג ממשך האתגר.`,
  ],
  [/^Task #(\d+) has an invalid frequency$/, n => `התדירות במשימה #${n} אינה תקינה.`],
  [/^Task #(\d+) has an invalid target value$/, n => `ערך היעד במשימה #${n} אינו תקין.`],
  [
    /^Task #(\d+) has an invalid measurement unit$/,
    n => `יחידת המדידה במשימה #${n} אינה תקינה.`,
  ],
]

function translateKnownMessage(message: string): string | null {
  if (/[\u0590-\u05FF]/.test(message)) {
    return message
  }

  const exactTranslation = exactMessages[message]
  if (exactTranslation) {
    return exactTranslation
  }

  for (const [pattern, translate] of numberedTaskMessages) {
    const match = message.match(pattern)
    if (match) {
      return translate(match[1])
    }
  }

  return null
}

function statusFallback(status: number): string {
  switch (status) {
    case 0:
      return 'לא ניתן להתחבר לשרת. בדקי את החיבור ונסי שוב.'
    case 401:
      return 'יש להתחבר למערכת לפני פרסום האתגר.'
    case 403:
      return 'אין לך הרשאה לפרסם את האתגר הזה.'
    case 404:
      return 'האתגר לא נמצא.'
    case 409:
      return 'האתגר השתנה או כבר פורסם. רענני את העמוד ונסי שוב.'
    case 422:
      return 'פרטי האתגר אינם תקינים. בדקי אותם ונסי שוב.'
    case 500:
      return 'אירעה שגיאה בשרת בעת פרסום האתגר. נסי שוב.'
    case 503:
      return 'השירות אינו זמין כרגע. נסי שוב מאוחר יותר.'
    default:
      return 'לא ניתן היה לפרסם את האתגר. נסי שוב.'
  }
}

export function getPublishErrorFeedback(error: PublishChallengeError): {
  message: string
  validationItems: string[]
} {
  const validationItems = error.validationErrors.length > 0
    ? [...new Set(
        error.validationErrors.map(
          item =>
            translateKnownMessage(item) ??
            'פרטי המשימה אינם תקינים. בדקי את הפרטים ונסי שוב.'
        )
      )]
    : []
  const translatedMessage = translateKnownMessage(error.message)

  return {
    message:
      validationItems.length > 0
        ? translatedMessage ?? validationHeading
        : translatedMessage ?? statusFallback(error.status),
    validationItems,
  }
}
