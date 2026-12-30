import { useRef, useState } from 'react'
import { Button, Input, SegmentedControl, ValidationMessage } from '../ui'
import type { ManualTaskData, ManualTaskFormData } from '../../types/task'
import { initialManualTaskForm } from '../../types/task'
import { buildManualTask, validateManualTask } from '../../utils/manualTaskValidation'
import { TaskKindIcon } from './TaskKindIcon'
import styles from './TaskForm.module.css'

interface TaskFormProps {
  challengeDuration?: number
  form: ManualTaskFormData
  onChange: (form: ManualTaskFormData) => void
  onSubmit: (task: ManualTaskData) => void
  editing?: boolean
  onCancelEdit?: () => void
  showErrors?: boolean
}

const kindOptions = [
  { value: 'execution', label: <span className={styles.kindLabel}><TaskKindIcon kind="execution" /> משימת ביצוע</span> },
  { value: 'quantitative', label: <span className={styles.kindLabel}><TaskKindIcon kind="quantitative" /> משימה כמותית</span> },
]
const frequencyOptions = [
  { value: 'daily', label: 'בכל יום' },
  { value: 'weekly', label: 'פעמים בשבוע' },
  { value: 'challenge', label: 'פעמים באתגר' },
  { value: 'once', label: 'ביום קבוע' },
]
const startTimingOptions = [
  { value: 'challengeStart', label: 'מתחילת האתגר' },
  { value: 'specificDay', label: 'מיום מסוים' },
  { value: 'specificWeek', label: 'משבוע מסוים' },
]

export function TaskForm({ challengeDuration, form, onChange, onSubmit, editing = false, onCancelEdit, showErrors = false }: TaskFormProps) {
  const [submitted, setSubmitted] = useState(false)
  const formRef = useRef<HTMLDivElement>(null)
  const errors = submitted || showErrors ? validateManualTask(form, { durationDays: challengeDuration }) : {}
  const updateField = <K extends keyof ManualTaskFormData>(field: K, value: ManualTaskFormData[K]) => {
    const next = { ...form, [field]: value }
    // Keep inactive fields from becoming hidden, unsaved data.
    if (field === 'kind' && value === 'execution') {
      next.unit = ''
      next.target = ''
    }
    if (field === 'frequency') {
      if (value !== 'weekly') next.timesPerWeek = ''
      if (value !== 'challenge') next.timesDuringChallenge = ''
      if (value === 'once') {
        next.startTiming = 'specificDay'
        next.specificWeek = ''
        next.specificDay = form.startTiming === 'specificDay' ? form.specificDay : '1'
      }
    }
    if (field === 'startTiming') {
      if (value !== 'specificDay') next.specificDay = ''
      if (value !== 'specificWeek') next.specificWeek = ''
    }
    onChange(next)
  }

  const handleSubmit = () => {
    setSubmitted(true)
    if (Object.keys(validateManualTask(form, { durationDays: challengeDuration })).length) {
      requestAnimationFrame(() => {
        const firstInvalid = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')
        firstInvalid?.focus({ preventScroll: true })
        firstInvalid?.scrollIntoView({ block: 'nearest' })
      })
      return
    }
    onSubmit(buildManualTask(form))
    onChange({ ...initialManualTaskForm })
    setSubmitted(false)
  }

  return (
    <div ref={formRef} className={styles.form} aria-label="טופס משימה">
      <h4 className={styles.heading}>{editing ? "עריכת משימה" : "הוספת משימה ידנית"}</h4>
      <div className={styles.firstRow}>
        <SegmentedControl id="task-kind" compact label="סוג משימה" options={kindOptions}
          value={form.kind} onChange={value => updateField('kind', value as ManualTaskFormData['kind'])} />
        <Input id="task-title" label="כותרת המשימה" value={form.title}
          onChange={e => updateField('title', e.target.value)} required error={errors.title} fullWidth />
      </div>
      <Input id="task-description" label="תיאור קצר" multiline rows={2} value={form.description}
        onChange={e => updateField('description', e.target.value)} fullWidth />
      {form.kind === 'quantitative' && (
        <div className={styles.equalRow}>
          <Input id="task-unit" label="יחידת מדידה" value={form.unit}
            onChange={e => updateField('unit', e.target.value)} required error={errors.unit} fullWidth />
          <Input id="task-target" label="ערך יעד (אופציונלי)" type="number" min="0" step="any"
            value={form.target} onChange={e => updateField('target', e.target.value)} error={errors.target} fullWidth />
        </div>
      )}
      <div className={styles.scheduleRow}>
        <SegmentedControl id="task-frequency" compact label="תדירות ביצוע" options={frequencyOptions}
          value={form.frequency} onChange={value => updateField('frequency', value as ManualTaskFormData['frequency'])} />
        {form.frequency === 'weekly' && (
          <Input id="task-times-weekly" label="מספר פעמים בשבוע" type="number" min="1" max="7" step="1"
            value={form.timesPerWeek} onChange={e => updateField('timesPerWeek', e.target.value)}
            required error={errors.timesPerWeek} fullWidth />
        )}
        {form.frequency === 'challenge' && (
          <Input id="task-times-challenge" label="מספר פעמים באתגר" type="number" min="1" step="1"
            value={form.timesDuringChallenge} onChange={e => updateField('timesDuringChallenge', e.target.value)}
            required error={errors.timesDuringChallenge} fullWidth />
        )}
        {form.frequency === 'once' && (
          <Input id="task-specific-day" label="יום ביצוע באתגר" type="number" min="1" max={challengeDuration || undefined} step="1"
            value={form.specificDay} onChange={e => updateField('specificDay', e.target.value)} required error={errors.specificDay} fullWidth />
        )}
      </div>
      {form.frequency !== 'once' && (
      <div className={styles.scheduleRow}>
        <SegmentedControl id="task-start-timing" compact label="מועד התחלת המשימה" options={startTimingOptions}
          value={form.startTiming} onChange={value => updateField('startTiming', value as ManualTaskFormData['startTiming'])} />
        {form.startTiming === 'specificDay' && (
          <Input id="task-specific-day" label="מספר היום באתגר" type="number" min="1" max={challengeDuration || undefined} step="1"
            value={form.specificDay} onChange={e => updateField('specificDay', e.target.value)} required error={errors.specificDay} fullWidth />
        )}
        {form.startTiming === 'specificWeek' && (
          <Input id="task-specific-week" label="מספר השבוע באתגר" type="number" min="1" max={challengeDuration ? Math.ceil(challengeDuration / 7) : undefined} step="1"
            value={form.specificWeek} onChange={e => updateField('specificWeek', e.target.value)} required error={errors.specificWeek} fullWidth />
        )}
      </div>
      )}
      {(submitted || showErrors) && Object.keys(errors).length > 0 && (
        <ValidationMessage>יש לתקן את השדות המסומנים</ValidationMessage>
      )}
      <div className={styles.actions}>
        {editing && <Button type="button" variant="ghost" size="sm" onClick={() => { setSubmitted(false); onCancelEdit?.() }}>ביטול עריכה</Button>}
        <Button type="button" variant="primary" size="sm" onClick={handleSubmit} startIcon={
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
        }>{editing ? "עדכון משימה בתוכנית" : "הוסף משימה לתוכנית"}</Button>
      </div>
    </div>
  )
}
