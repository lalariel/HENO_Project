// Challenge dates are civil dates, not local-midnight timestamps.
export function dateOnChallengeDay(start: string, day: number): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start) || !Number.isSafeInteger(day) || day < 1) return ''
  const date = new Date(start + 'T00:00:00Z')
  if (!Number.isFinite(date.valueOf()) || date.toISOString().slice(0, 10) !== start) return ''
  date.setUTCDate(date.getUTCDate() + day - 1)
  if (!Number.isFinite(date.valueOf()) || date.getUTCFullYear() > 9999) return ''
  return date.toISOString().slice(0, 10)
}

export function challengeEndDate(start: string, duration: string | number): string {
  return dateOnChallengeDay(start, Number(duration))
}
