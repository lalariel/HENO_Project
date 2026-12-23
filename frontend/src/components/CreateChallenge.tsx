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

        <h3>פרטים נוספים</h3>

        <div>
          <label htmlFor="challenge-frequency">
            תדירות משימות
          </label>
          <select
            id="challenge-frequency"
            value={form.task_frequency}
            onChange={e =>
              updateField('task_frequency', e.target.value)
            }
          >
            <option value="">בחרי תדירות</option>
            <option value="daily">יומית</option>
            <option value="weekly">שבועית</option>
            <option value="monthly">חודשית</option>
          </select>
        </div>

        <div>
          <label htmlFor="challenge-start-date">
            תאריך התחלה
          </label>
          <input
            id="challenge-start-date"
            type="date"
            value={form.start_date}
            onChange={e =>
              updateField('start_date', e.target.value)
            }
          />
        </div>

        <div>
          <label htmlFor="challenge-end-date">
            תאריך סיום
          </label>
          <input
            id="challenge-end-date"
            type="date"
            value={form.end_date}
            min={form.start_date || undefined}
            onChange={e =>
              updateField('end_date', e.target.value)
            }
          />
        </div>

        <div>
          <label htmlFor="challenge-tags">
            תגיות
          </label>
          <input
            id="challenge-tags"
            value={form.tags}
            placeholder="לימודים, התמדה, התפתחות אישית"
            onChange={e =>
              updateField('tags', e.target.value)
            }
          />
          <small>
            הפרידי בין התגיות באמצעות פסיקים
          </small>
        </div>

        <h3>סוג האתגר והמשתתפים</h3>

        <div>
          <label htmlFor="challenge-type">
            סוג האתגר
          </label>

          <select
            id="challenge-type"
            value={form.challenge_type}
            onChange={e => {
              const type = e.target.value as
                ChallengeFormData['challenge_type']

              setForm(previous => ({
                ...previous,
                challenge_type: type,
                min_participants:
                  type === 'private'
                    ? ''
                    : previous.min_participants,
                max_participants:
                  type === 'private'
                    ? ''
                    : previous.max_participants,
              }))
            }}
          >
            <option value="private">אתגר פרטי</option>
            <option value="group">אתגר קבוצתי</option>
            <option value="public">אתגר ציבורי</option>
          </select>
        </div>

        {form.challenge_type !== 'private' && (
          <>
            <div>
              <label htmlFor="min-participants">
                מינימום משתתפים
              </label>
              <input
                id="min-participants"
                type="number"
                min="1"
                step="1"
                value={form.min_participants}
                onChange={e =>
                  updateField(
                    'min_participants',
                    e.target.value
                  )
                }
              />
            </div>

            <div>
              <label htmlFor="max-participants">
                מקסימום משתתפים
              </label>
              <input
                id="max-participants"
                type="number"
                min={form.min_participants || '1'}
                step="1"
                value={form.max_participants}
                onChange={e =>
                  updateField(
                    'max_participants',
                    e.target.value
                  )
                }
              />
            </div>
          </>
        )}

        <button type="submit" disabled>
          שמירת טיוטה
        </button>
      </form>
    </section>
  )
}

export default CreateChallenge
