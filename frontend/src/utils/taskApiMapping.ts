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
