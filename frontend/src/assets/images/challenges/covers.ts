import landscape from '../../illustrations/auth-landscape.webp'

const images = import.meta.glob<string>('./*.{webp,png,jpg,jpeg,svg}', {
  eager: true, import: 'default', query: '?url',
})

const categories: Record<string, string> = {
  'בריאות ותזונה': 'health', 'ספורט וכושר': 'fitness', 'לימודים ולמידה': 'learning',
  בריאות: 'health', תזונה: 'health', ספורט: 'fitness', כושר: 'fitness',
  'כושר גופני': 'fitness', לימודים: 'learning', למידה: 'learning',
  יצירתיות: 'creativity', יצירה: 'creativity',
  'התפתחות אישית': 'personal-development', 'אורח חיים': 'lifestyle',
}

function findImage(key: string) {
  for (const ext of ['webp', 'png', 'jpg', 'jpeg', 'svg']) {
    const url = images['./' + key + '.' + ext]
    if (url) return url
  }
}

export function coverFor(category?: string | null) {
  const key = category?.trim().toLowerCase() || 'default'
  return findImage(categories[key] ?? key) ?? findImage('default') ?? landscape
}
