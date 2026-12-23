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
import { BrandLogo, Button, Card, Input, Select } from './ui'
import './CreateChallenge.css'

const frequencyOptions = [
  { value: 'daily', label: 'יומית' },
  { value: 'weekly', label: 'שבועית' },
  { value: 'monthly', label: 'חודשית' },
]

const challengeTypeOptions = [
  { value: 'private', label: 'אתגר פרטי' },
  { value: 'group', label: 'אתגר קבוצתי' },
  { value: 'public', label: 'אתגר ציבורי' },
]

function CreateChallenge() {
  const [form, setForm] = useState<ChallengeFormData>(
    initialChallengeForm,
  )
  const [errors, setErrors] = useState<ChallengeErrors>({})
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  const updateField = <K extends keyof ChallengeFormData>(
    field: K,
    value: ChallengeFormData[K],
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

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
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
        setErrorMessage('אירעה שגיאה בלתי צפויה. נסי שוב.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card
      as="section"
      variant="elevated"
      padding="lg"
      aria-labelledby="challenge-title"
      className="create-challenge"
      header={
        <div className="challenge-header">
          <BrandLogo variant="icon" size="medium" />
          <div>
            <h2 id="challenge-title">יוצרים אתגר חדש</h2>
            <p>בחרו יעד שמדליק אתכם והפכו אותו למסע קטן וברור.</p>
          </div>
        </div>
      }
    >
      <form onSubmit={handleSubmit} noValidate>
        <fieldset disabled={loading}>
          <div className="challenge-form-grid">
            <Input
              id="challenge-name"
              label="שם האתגר"
              value={form.name}
              onChange={(event) =>
                updateField('name', event.target.value)
              }
              required
              error={errors.name}
              fullWidth
            />

            <Input
              id="challenge-category"
              label="קטגוריה"
              value={form.category}
              onChange={(event) =>
                updateField('category', event.target.value)
              }
              required
              error={errors.category}
              fullWidth
            />

            <Input
              id="challenge-duration"
              label="משך האתגר בימים"
              type="number"
              min="1"
              step="1"
              value={form.duration_days}
              onChange={(event) =>
                updateField('duration_days', event.target.value)
              }
              required
              error={errors.duration_days}
              fullWidth
            />

            <Input
              id="challenge-goal"
              label="מטרת האתגר"
              multiline
              rows={3}
              value={form.goal}
              onChange={(event) =>
                updateField('goal', event.target.value)
              }
              required
              error={errors.goal}
              fullWidth
            />

            <Input
              id="challenge-description"
              label="תיאור האתגר"
              multiline
              rows={4}
              value={form.description}
              onChange={(event) =>
                updateField('description', event.target.value)
              }
              required
              error={errors.description}
              fullWidth
            />

            <div className="challenge-section-title">
              <h3>פרטים נוספים</h3>
            </div>

            <Select
              id="challenge-frequency"
              label="תדירות משימות"
              value={form.task_frequency}
              placeholder="בחרי תדירות"
              options={frequencyOptions}
              onChange={(event) =>
                updateField('task_frequency', event.target.value)
              }
              fullWidth
            />

            <Input
              id="challenge-start-date"
              label="תאריך התחלה"
              type="date"
              value={form.start_date}
              onChange={(event) =>
                updateField('start_date', event.target.value)
              }
              fullWidth
            />

            <Input
              id="challenge-end-date"
              label="תאריך סיום"
              type="date"
              value={form.end_date}
              min={form.start_date || undefined}
              onChange={(event) =>
                updateField('end_date', event.target.value)
              }
              error={errors.end_date}
              fullWidth
            />

            <Input
              id="challenge-tags"
              label="תגיות"
              value={form.tags}
              placeholder="לימודים, התמדה, התפתחות אישית"
              helperText="הפרידי בין התגיות באמצעות פסיקים"
              onChange={(event) =>
                updateField('tags', event.target.value)
              }
              fullWidth
            />

            <div className="challenge-section-title">
              <h3>סוג האתגר והמשתתפים</h3>
            </div>

            <Select
              id="challenge-type"
              label="סוג האתגר"
              value={form.challenge_type}
              options={challengeTypeOptions}
              onChange={(event) => {
                const type = event.target.value as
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
              fullWidth
            />

            {form.challenge_type !== 'private' ? (
              <>
                <Input
                  id="min-participants"
                  label="מינימום משתתפים"
                  type="number"
                  min="1"
                  step="1"
                  value={form.min_participants}
                  onChange={(event) =>
                    updateField(
                      'min_participants',
                      event.target.value,
                    )
                  }
                  error={errors.min_participants}
                  fullWidth
                />

                <Input
                  id="max-participants"
                  label="מקסימום משתתפים"
                  type="number"
                  min={form.min_participants || '1'}
                  step="1"
                  value={form.max_participants}
                  onChange={(event) =>
                    updateField(
                      'max_participants',
                      event.target.value,
                    )
                  }
                  error={errors.max_participants}
                  fullWidth
                />
              </>
            ) : null}
          </div>
        </fieldset>

        <div className="challenge-form-status" aria-live="polite">
          {successMessage ? (
            <p className="challenge-success" role="status">
              {successMessage}
            </p>
          ) : null}
          {errorMessage ? (
            <p className="challenge-error" role="alert">
              {errorMessage}
            </p>
          ) : null}
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          loading={loading}
        >
          שמירת טיוטה
        </Button>
      </form>
    </Card>
  )
}

export default CreateChallenge
