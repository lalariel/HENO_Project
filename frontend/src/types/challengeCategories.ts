export const challengeCategories = [
  'בריאות ותזונה',
  'ספורט וכושר',
  'לימודים ולמידה',
  'יצירתיות',
  'התפתחות אישית',
  'אורח חיים',
  'אחר',
] as const

export const challengeCategoryOptions = challengeCategories.map(category => ({
  value: category,
  label: category,
}))
