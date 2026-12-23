import './CreateChallenge.css'
import { useState } from 'react'
import type { FormEvent } from 'react'

import { initialChallengeForm } from '../types/challenge'
import type { ChallengeFormData } from '../types/challenge'

function CreateChallenge() {
  const [form, setForm] = useState<ChallengeFormData>(
    initialChallengeForm
  )

  const updateField = <K extends keyof ChallengeFormData,>(
    field: K,
    value: ChallengeFormData[K]
  ) => {
    setForm(previous => ({
      ...previous,
      [field]: value,
    }))
  }

  const handleSubmit = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()
    // API integration will be implemented in task 82.
  }

  return (
    <section dir="rtl" className="create-challenge">
      <h2>יצירת אתגר חדש</h2>

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="challenge-name">
            שם האתגר *
          </label>
          <input
            id="challenge-name"
            value={form.name}
            onChange={e =>
              updateField('name', e.target.value)
            }
            required
          />
        </div>

        <div>
          <label htmlFor="challenge-goal">
            מטרת האתגר *
          </label>
          <textarea
            id="challenge-goal"
            value={form.goal}
            onChange={e =>
              updateField('goal', e.target.value)
            }
            required
          />
        </div>

        <div>
          <label htmlFor="challenge-description">
            תיאור האתגר *
          </label>
          <textarea
            id="challenge-description"
            value={form.description}
            onChange={e =>
              updateField('description', e.target.value)
            }
            required
          />
        </div>

        <div>
          <label htmlFor="challenge-category">
            קטגוריה *
          </label>
          <input
            id="challenge-category"
            value={form.category}
            onChange={e =>
              updateField('category', e.target.value)
            }
            required
          />
        </div>

        <div>
          <label htmlFor="challenge-duration">
            משך האתגר בימים *
          </label>
          <input
            id="challenge-duration"
            type="number"
            min="1"
            step="1"
            value={form.duration_days}
            onChange={e =>
              updateField('duration_days', e.target.value)
            }
            required
          />
        </div>

        <button type="submit" disabled>
          שמירת טיוטה
        </button>
      </form>
    </section>
  )
}

export default CreateChallenge
