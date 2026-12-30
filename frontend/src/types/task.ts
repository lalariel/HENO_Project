export type ManualTaskKind = 'execution' | 'quantitative'

export type ManualTaskFrequency =
  | 'daily'
  | 'weekly'
  | 'challenge'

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
