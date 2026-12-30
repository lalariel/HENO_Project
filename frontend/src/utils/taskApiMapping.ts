import type { ManualTaskData, TaskCreatePayload } from '../types/task'

export function toTaskPayload(task: ManualTaskData): TaskCreatePayload {
  return {
    task_kind: task.kind,
    title: task.title.trim(),
    description: task.description.trim() || null,
    day_number: task.startTiming === 'specificWeek' ? null : task.startTiming === 'specificDay' ? task.specificDay! : 1,
    week_number: task.startTiming === 'specificWeek' ? task.specificWeek! : null,
    frequency: task.frequency,
    frequency_count: task.frequency === 'weekly' ? task.timesPerWeek! : task.frequency === 'challenge' ? task.timesDuringChallenge! : null,
    measurement_unit: task.kind === 'quantitative' ? task.unit!.trim() : null,
    target_value: task.kind === 'quantitative' ? task.target ?? null : null,
  }
}

export function fromSavedTask(task: import('../types/task').SavedTask): import('../types/task').ManualTaskItem {
  return {
    id: task.id,
    kind: task.task_kind,
    title: task.title,
    description: task.description ?? '',
    unit: task.measurement_unit ?? undefined,
    target: task.target_value ?? undefined,
    frequency: task.frequency === 'once' ? 'challenge' : task.frequency,
    timesPerWeek: task.frequency === 'weekly' ? task.frequency_count ?? 1 : undefined,
    timesDuringChallenge: task.frequency === 'once' ? 1 : task.frequency === 'challenge' ? task.frequency_count ?? undefined : undefined,
    startTiming: task.week_number !== null ? 'specificWeek' : task.day_number === 1 ? 'challengeStart' : 'specificDay',
    specificDay: task.day_number ?? undefined,
    specificWeek: task.week_number ?? undefined,
  }
}
