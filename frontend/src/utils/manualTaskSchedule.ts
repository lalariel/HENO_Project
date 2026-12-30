import type { ManualTaskData } from '../types/task'

export interface TaskOccurrenceWindow {
  startDay: number
  endDay: number
  count: number
}

export function getTaskStartDay(task: ManualTaskData): number {
  if (task.startTiming === 'specificDay') return task.specificDay ?? 1
  if (task.startTiming === 'specificWeek') return ((task.specificWeek ?? 1) - 1) * 7 + 1
  return 1
}

// Each weekly window is aligned with challenge weeks; partial weeks
// have at most one check per available day. No fixed weekdays are invented.
// This is a local preview policy pending backend agreement.
export function* iterateTaskWindows(task: ManualTaskData, duration: number): Generator<TaskOccurrenceWindow> {
  const start = getTaskStartDay(task)
  if (!Number.isSafeInteger(duration) || duration < 1 || start < 1 || start > duration) return
  if (task.frequency === 'once') {
    yield { startDay: start, endDay: start, count: 1 }
  } else if (task.frequency === 'daily') {
    for (let day = start; day <= duration; day++) yield { startDay: day, endDay: day, count: 1 }
  } else if (task.frequency === 'weekly') {
    for (let day = start; day <= duration;) {
      const endDay = Math.min(duration, Math.ceil(day / 7) * 7)
      yield { startDay: day, endDay, count: Math.min(task.timesPerWeek ?? 0, endDay - day + 1) }
      day = endDay + 1
    }
  } else {
    yield { startDay: start, endDay: duration, count: task.timesDuringChallenge ?? 0 }
  }
}

export function countTaskOccurrences(task: ManualTaskData, duration: number): number | null {
  const start = getTaskStartDay(task)
  if (!Number.isSafeInteger(duration) || duration < 1 || start < 1 || start > duration) return null
  if (task.frequency === 'once') return 1
  if (task.frequency === 'daily') return duration - start + 1
  if (task.frequency === 'challenge') return task.timesDuringChallenge ?? 0
  const rate = task.timesPerWeek ?? 0
  const firstWeek = Math.ceil(start / 7)
  const lastWeek = Math.ceil(duration / 7)
  if (firstWeek === lastWeek) return Math.min(rate, duration - start + 1)
  const first = Math.min(rate, firstWeek * 7 - start + 1)
  const last = Math.min(rate, duration - (lastWeek - 1) * 7)
  return first + last + Math.max(0, lastWeek - firstWeek - 1) * rate
}
