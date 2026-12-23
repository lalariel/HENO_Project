
import './CreateChallenge.css'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { initialChallengeForm } from '../types/challenge'
import type { ChallengeFormData } from '../types/challenge'

import {
  validateChallenge,
  type ChallengeErrors,
} from '../utils/challengeValidation'

import {
  buildChallengePayload,
  createChallenge,
  ChallengeApiError,
} from '../services/challengeService'

function CreateChallenge() {
  const [form, setForm] = useState<ChallengeFormData>(
    initialChallengeForm
  )

  const [errors, setErrors] = useState<ChallengeErrors>({})
  const [submitted, setSubmitted] = useState(false)

  const [loading, setLoading] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  const updateField = <K extends keyof ChallengeFormData,>(
    field: K,
    value: ChallengeFormData[K]
  ) => {
    const updatedForm = {
      ...form,
      [field]: value,
    }

    setForm(updatedForm)
    setSuccessMessage('')
    setErrorMessage('')

    if (submitted) {
      setErrors(validateChallenge(updatedForm))
    }
  }

  async function handleSubmit(
    e: FormEvent<HTMLFormElement>
  ) {
    e.preventDefault()

    if (loading) {
      return
    }

    setSubmitted(true)
    setSuccessMessage('')
    setErrorMessage('')

    const validationErrors = validateChallenge(form)
    setErrors(validationErrors)

    if (Object.keys(validationErrors).length > 0) {
      setErrorMessage('יש לתקן את השדות המסומנים')
      return
    }

    setLoading(true)

    try {
      const payload = buildChallengePayload(form)

      await createChallenge(payload)

      setSuccessMessage('האתגר נשמר בהצלחה כטיוטה!')

      setForm(initialChallengeForm)
      setErrors({})
      setSubmitted(false)

    } catch (error) {
      if (error instanceof ChallengeApiError) {
        setErrorMessage(error.message)
      } else {
        setErrorMessage(
          'אירעה שגיאה בלתי צפויה. נסי שוב.'
        )
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <section dir="rtl" className="create-challenge">
      <h2>יצירת אתגר חדש</h2>

      <form onSubmit={handleSubmit} noValidate>
        <fieldset disabled={loading}>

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
            {errors.name && (
              <span className="field-error">
                {errors.name}
              </span>
            )}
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
            {errors.goal && (
              <span className="field-error">
                {errors.goal}
              </span>
            )}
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
            {errors.description && (
              <span className="field-error">
                {errors.description}
              </span>
            )}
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
            {errors.category && (
              <span className="field-error">
                {errors.category}
              </span>
            )}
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
            {errors.duration_days && (
              <span className="field-error">
                {errors.duration_days}
              </span>
            )}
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
            {errors.end_date && (
              <span className="field-error">
                {errors.end_date}
              </span>
            )}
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

                const updatedForm = {
                  ...form,
                  challenge_type: type,
                  min_participants:
                    type === 'private'
                      ? ''
                      : form.min_participants,
                  max_participants:
                    type === 'private'
                      ? ''
                      : form.max_participants,
                }

                setForm(updatedForm)
                setSuccessMessage('')
                setErrorMessage('')

                if (submitted) {
                  setErrors(validateChallenge(updatedForm))
                }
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
                {errors.min_participants && (
                  <span className="field-error">
                    {errors.min_participants}
                  </span>
                )}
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
                {errors.max_participants && (
                  <span className="field-error">
                    {errors.max_participants}
                  </span>
                )}
              </div>
            </>
          )}

        </fieldset>

        {successMessage && (
          <div className="success-message" role="status">
            {successMessage}
          </div>
        )}

        {errorMessage && (
          <div className="error-message" role="alert">
            {errorMessage}
          </div>
        )}

        <button type="submit" disabled={loading}>
          {loading ? 'שומר טיוטה...' : 'שמירת טיוטה'}
        </button>
      </form>
    </section>
  )
}

export default CreateChallenge
