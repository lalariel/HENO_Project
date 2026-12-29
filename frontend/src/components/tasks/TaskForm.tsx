import { useState } from 'react'
import { Button, Input, SegmentedControl } from '../ui'
import type {
  ManualTaskData,
  ManualTaskFormData,
  ManualTaskFrequency,
  ManualTaskStartTiming,
} from '../../types/task'
import { initialManualTaskForm } from '../../types/task'
import {
  buildManualTask,
  validateManualTask,
  type ManualTaskErrors,
} from '../../utils/manualTaskValidation'
import styles from './TaskForm.module.css'

interface TaskFormProps {
  challengeDuration?: number
  challengeStartDate?: string
  challengeEndDate?: string
  onSubmit: (task: ManualTaskData) => void
  onCancel: () => void
}

const kindOptions = [
  { value: 'execution', label: 'משימת ביצוע' },
  { value: 'quantitative', label: 'משימה כמותית' },
]

const frequencyOptions = [
  { value: 'daily', label: 'בכל יום' },
  { value: 'weekly', label: 'X פעמים בשבוע' },
  { value: 'challenge', label: 'X פעמים במהלך האתגר' },
  { value: 'once', label: 'פעם אחת' },
]

const startTimingOptions = [
  { value: 'challengeStart', label: 'מתחילת האתגר' },
  { value: 'specificDate', label: 'מיום מסוים' },
  { value: 'specificWeek', label: 'משבוע מסוים' },
]

export function TaskForm({
  challengeDuration,
  challengeStartDate,
  challengeEndDate,
  onSubmit,
  onCancel,
}: TaskFormProps) {
  const [form, setForm] =
    useState<ManualTaskFormData>(initialManualTaskForm)
  const [errors, setErrors] = useState<ManualTaskErrors>({})
  const [submitted, setSubmitted] = useState(false)

  const updateField = <K extends keyof ManualTaskFormData>(
    field: K,
    value: ManualTaskFormData[K],
  ) => {
    const next = { ...form, [field]: value }
    setForm(next)
    if (submitted) {
      setErrors(
        validateManualTask(next, {
          durationDays: challengeDuration,
          startDate: challengeStartDate,
          endDate: challengeEndDate,
        }),
      )
    }
  }

  const handleSubmit = () => {
    setSubmitted(true)
    const nextErrors = validateManualTask(form, {
      durationDays: challengeDuration,
      startDate: challengeStartDate,
      endDate: challengeEndDate,
    })
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      return
    }
    onSubmit(buildManualTask(form))
  }

  return (
    <div className={styles.form} aria-label="טופס משימה">
      <div className={styles.segmented}>
        <SegmentedControl
          id="task-kind"
          label="סוג משימה"
          options={kindOptions}
          value={form.kind}
          onChange={(value) =>
            updateField('kind', value as ManualTaskFormData['kind'])
          }
        />
      </div>

      <div className={styles.fullWidth}>
        <Input
          id="task-title"
          label="כותרת המשימה"
          value={form.title}
          onChange={(event) => updateField('title', event.target.value)}
          required
          error={errors.title}
          fullWidth
        />
      </div>

      <div className={styles.fullWidth}>
        <Input
          id="task-description"
          label="תיאור קצר"
          multiline
          rows={3}
          value={form.description}
          onChange={(event) =>
            updateField('description', event.target.value)
          }
          fullWidth
        />
      </div>

      {form.kind === 'quantitative' ? (
        <>
          <Input
            id="task-unit"
            label="יחידת מדידה"
            value={form.unit}
            onChange={(event) => updateField('unit', event.target.value)}
            required
            error={errors.unit}
            fullWidth
          />
          <Input
            id="task-target"
            label="ערך יעד אופציונלי"
            type="number"
            min="0"
            step="any"
            value={form.target}
            onChange={(event) => updateField('target', event.target.value)}
            error={errors.target}
            fullWidth
          />
        </>
      ) : null}

      <div className={styles.segmented}>
        <SegmentedControl
          id="task-frequency"
          label="תדירות ביצוע"
          options={frequencyOptions}
          value={form.frequency}
          onChange={(value) =>
            updateField(
              'frequency',
              value as ManualTaskFrequency,
            )
          }
        />
      </div>

      {form.frequency === 'weekly' ? (
        <div className={styles.fullWidth}>
          <Input
            id="task-times-weekly"
            label="מספר הפעמים בשבוע"
            type="number"
            min="1"
            max="7"
            step="1"
            value={form.timesPerWeek}
            onChange={(event) =>
              updateField('timesPerWeek', event.target.value)
            }
            required
            error={errors.timesPerWeek}
            fullWidth
          />
        </div>
      ) : null}

      {form.frequency === 'challenge' ? (
        <div className={styles.fullWidth}>
          <Input
            id="task-times-challenge"
            label="מספר הפעמים במהלך האתגר"
            type="number"
            min="1"
            step="1"
            value={form.timesDuringChallenge}
            onChange={(event) =>
              updateField('timesDuringChallenge', event.target.value)
            }
            required
            error={errors.timesDuringChallenge}
            fullWidth
          />
        </div>
      ) : null}

      <div className={styles.segmented}>
        <SegmentedControl
          id="task-start-timing"
          label={
            form.frequency === 'once'
              ? 'מועד הביצוע'
              : 'מועד התחלת המשימה'
          }
          options={startTimingOptions}
          value={form.startTiming}
          onChange={(value) =>
            updateField(
              'startTiming',
              value as ManualTaskStartTiming,
            )
          }
        />
      </div>

      {form.startTiming === 'specificDate' ? (
        <div className={styles.fullWidth}>
          <Input
            id="task-specific-date"
            label={
              form.frequency === 'once' ? 'תאריך הביצוע' : 'תאריך התחלה'
            }
            type="date"
            value={form.specificDate}
            onChange={(event) =>
              updateField('specificDate', event.target.value)
            }
            required
            error={errors.specificDate}
            fullWidth
          />
        </div>
      ) : null}

      {form.startTiming === 'specificWeek' ? (
        <div className={styles.fullWidth}>
          <Input
            id="task-specific-week"
            label="מספר השבוע"
            type="number"
            min="1"
            step="1"
            value={form.specificWeek}
            onChange={(event) =>
              updateField('specificWeek', event.target.value)
            }
            required
            error={errors.specificWeek}
            fullWidth
          />
        </div>
      ) : null}

      {submitted && Object.keys(errors).length > 0 ? (
        <p className={styles.errorSummary} role="alert">
          יש לתקן את השדות המסומנים
        </p>
      ) : null}

      <div className={styles.actions}>
        <Button type="button" variant="ghost" onClick={onCancel}>
          ביטול
        </Button>
        <Button type="button" variant="primary" onClick={handleSubmit}>
          שמירת משימה
        </Button>
      </div>
    </div>
  )
}
