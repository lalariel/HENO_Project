export type ManualTaskKind = 'execution' | 'quantitative'

export type ManualTaskFrequency =
  | 'daily'
  | 'weekly'
  | 'challenge'
  | 'once'

export type ManualTaskStartTiming =
  | 'challengeStart'
  | 'specificDay'
  | 'specificWeek'

export interface ManualTaskData {
  kind: ManualTaskKind
  title: string
  description: string
  unit?: string
  target?: number
  frequency: ManualTaskFrequency
  timesPerWeek?: number
  timesDuringChallenge?: number
  startTiming: ManualTaskStartTiming
  specificDay?: number
  specificWeek?: number
}

export interface ManualTaskFormData {
  kind: ManualTaskKind
  title: string
  description: string
  unit: string
  target: string
  frequency: ManualTaskFrequency
  timesPerWeek: string
  timesDuringChallenge: string
  startTiming: ManualTaskStartTiming
  specificDay: string
  specificWeek: string
}

export const initialManualTaskForm: ManualTaskFormData = {
  kind: 'execution',
  title: '',
  description: '',
  unit: '',
  target: '',
  frequency: 'daily',
  timesPerWeek: '',
  timesDuringChallenge: '',
  startTiming: 'challengeStart',
  specificDay: '',
  specificWeek: '',
}

export interface ManualTaskItem extends ManualTaskData {
  id: string
}

export interface TaskCreatePayload {
  task_kind: ManualTaskKind
  title: string
  description: string | null
  day_number: number | null
  week_number: number | null
  frequency: ManualTaskFrequency
  frequency_count: number | null
  measurement_unit: string | null
  target_value: number | null
}

export interface SavedTask extends Omit<TaskCreatePayload, 'frequency'> {
  id: string
  challenge_id: string
  frequency: ManualTaskFrequency | 'once'
}
