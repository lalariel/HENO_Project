export type ManualTaskKind = 'execution' | 'quantitative'

export type ManualTaskFrequency =
  | 'daily'
  | 'weekly'
  | 'challenge'
  | 'once'

export type ManualTaskStartTiming =
  | 'challengeStart'
  | 'specificDate'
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
  specificDate?: string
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
  specificDate: string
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
  specificDate: '',
  specificWeek: '',
}
