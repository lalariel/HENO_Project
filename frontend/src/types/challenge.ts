import type { SavedTask, TaskCreatePayload } from './task'

export type ChallengeType = 'private' | 'group' | 'public'

// Request payload for POST /challenges
export interface ChallengeCreate {
  // Required fields
  name: string
  description: string
  goal: string
  category: string
  duration_days: number

  tasks?: TaskCreatePayload[]

  // Optional fields
  task_frequency?: string | null
  start_date?: string | null
  end_date?: string | null
  tags?: string[]
  challenge_type?: ChallengeType
  min_participants?: number | null
  max_participants?: number | null
}

// Form state before validation and submission
export interface ChallengeFormData {
  name: string
  description: string
  goal: string
  category: string
  duration_days: string
  task_frequency: string
  start_date: string
  end_date: string
  tags: string
  challenge_type: ChallengeType
  min_participants: string
  max_participants: string
}

export const initialChallengeForm: ChallengeFormData = {
  name: '',
  description: '',
  goal: '',
  category: '',
  duration_days: '',
  task_frequency: '',
  start_date: '',
  end_date: '',
  tags: '',
  challenge_type: 'private',
  min_participants: '',
  max_participants: '',
}

export interface SavedChallenge {
  id: string
  name: string
  status: string
  duration_days: number
  start_date?: string | null
  tasks: SavedTask[]
}
