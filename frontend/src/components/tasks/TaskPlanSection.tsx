import { useCallback, useState } from 'react'
import type { ManualTaskData, ManualTaskFormData, ManualTaskItem } from '../../types/task'
import { initialManualTaskForm } from '../../types/task'
import { Button, Modal, IconActionButton, ValidationMessage } from '../ui'
import { manualTaskToForm, validateManualTask } from '../../utils/manualTaskValidation'
import { countTaskOccurrences } from '../../utils/manualTaskSchedule'
import { TaskForm } from './TaskForm'
import { TaskKindIcon } from './TaskKindIcon'
import styles from './TaskPlanSection.module.css'

interface TaskPlanSectionProps {
  challengeDuration?: number
  tasks: ManualTaskItem[]
  onTasksChange: (tasks: ManualTaskItem[]) => void
  form: ManualTaskFormData
  onFormChange: (form: ManualTaskFormData) => void
  editingId: string | null
  onEditingChange: (id: string | null) => void
  validationRequested: boolean
  issue: string
}

function frequencyLabel(task: ManualTaskData) {
  if (task.frequency === 'once') return 'ביצוע חד-פעמי'
  if (task.frequency === 'daily') return 'בכל יום'
  if (task.frequency === 'weekly') return `${task.timesPerWeek} פעמים בשבוע`
  return task.timesDuringChallenge === 1 ? 'פעם אחת במהלך האתגר' : `${task.timesDuringChallenge} פעמים באתגר`
}
function startLabel(task: ManualTaskData) {
  if (task.frequency === 'once' && task.specificDay !== undefined) return `ביום ${task.specificDay}`
  if (task.startTiming === 'specificDay') return `מיום ${task.specificDay}`
  if (task.startTiming === 'specificWeek') return `משבוע ${task.specificWeek}`
  return 'מתחילת האתגר'
}
function ActionIcon({ kind }: { kind: 'edit' | 'delete' }) {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {kind === 'edit' ? <path d="m14 5 5 5M4 20l5-1L20 8l-5-5L4 14z" /> :
      <><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5m4-5v5" /></>}
  </svg>
}

export function TaskPlanSection({
  challengeDuration, tasks, onTasksChange, form, onFormChange,
  editingId, onEditingChange, validationRequested, issue,
}: TaskPlanSectionProps) {
  const [expanded, setExpanded] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [replaceEditId, setReplaceEditId] = useState<string | null>(null)
  const [dismissedIssue, setDismissedIssue] = useState('')
  const open = expanded || Boolean(issue && issue !== dismissedIssue)
  const closeDelete = useCallback(() => setDeleteId(null), [])
  const closeReplaceEdit = useCallback(() => setReplaceEditId(null), [])
  const resetForm = () => {
    onEditingChange(null)
    onFormChange({ ...initialManualTaskForm })
  }
  const submitTask = (task: ManualTaskData) => {
    if (editingId) onTasksChange(tasks.map(item => item.id === editingId ? { ...task, id: item.id } : item))
    else onTasksChange([...tasks, { ...task, id: crypto.randomUUID() }])
    onEditingChange(null)
  }
  const beginEdit = (id: string) => {
    const task = tasks.find(item => item.id === id)
    if (!task) return
    onEditingChange(id)
    onFormChange(manualTaskToForm(task))
    setExpanded(true)
    requestAnimationFrame(() => document.getElementById('task-title')?.focus())
  }
  const requestEdit = (id: string) => {
    if (editingId === id) { setExpanded(true); return }
    const original = tasks.find(item => item.id === editingId)
    const baseline = original ? manualTaskToForm(original) : initialManualTaskForm
    if (JSON.stringify(form) !== JSON.stringify(baseline)) setReplaceEditId(id)
    else beginEdit(id)
  }
  const confirmDelete = () => {
    onTasksChange(tasks.filter(task => task.id !== deleteId))
    if (editingId === deleteId) resetForm()
    closeDelete()
  }

  return (
    <section className={styles.section}>
      <button type="button" className={styles.header} aria-expanded={open}
        aria-controls="task-plan-panel" onClick={() => { setExpanded(!open); setDismissedIssue(open ? issue : "") }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="4" width="18" height="16" rx="3" />
          <path d="M8 2v4m8-4v4M3 9h18M8 13h3m-3 4h6" />
        </svg>
        בניית תוכנית משימות
        <svg className={`${styles.chevron} ${open ? styles.expanded : ''}`} width="18" height="18"
          viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
          strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
      </button>
      <div className={styles.panel}>
        <h4 className={styles.listHeading}>רשימת משימות <span aria-live="polite">({tasks.length} משימות)</span></h4>
        {tasks.length > 0 && (
          <ul className={styles.taskList}>
            {tasks.map(task => {
              const count = countTaskOccurrences(task, challengeDuration ?? 0)
              const errors = validationRequested ? Object.values(validateManualTask(manualTaskToForm(task), { durationDays: challengeDuration })) : []
              return <li key={task.id} className={[styles.taskRow, editingId === task.id && styles.editing].filter(Boolean).join(' ')}>
                <span className={styles.kindIcon} title={task.kind === 'execution' ? 'משימת ביצוע' : 'משימה כמותית'}><TaskKindIcon kind={task.kind} /></span>
                <div className={styles.taskDetails}>
                  <strong>{task.title}{editingId === task.id && <span className={styles.editBadge}>בעריכה</span>}</strong>
                  {task.description && <span className={styles.description}>{task.description}</span>}
                  <div className={styles.meta}>
                    {task.kind === 'quantitative' && <span>{task.target !== undefined ? `${task.target} ` : ''}{task.unit}</span>}
                    <span>{frequencyLabel(task)}</span><span>{startLabel(task)}</span>
                    {(task.frequency === 'weekly' || task.frequency === 'daily') && count !== null && count > 1 && errors.length === 0 && <span>סה״כ {count} ביצועים בתקופה</span>}
                  </div>
                  {errors.length > 0 && <ValidationMessage>{errors.join(' · ')}</ValidationMessage>}
                </div>
                <div className={styles.rowActions}>
                  <IconActionButton label="עריכת משימה" aria-pressed={editingId === task.id} aria-label={`עריכת ${task.title}`} onClick={() => requestEdit(task.id)}><ActionIcon kind="edit" /></IconActionButton>
                  <IconActionButton label="מחיקת משימה" tone="danger" aria-label={`מחיקת ${task.title}`} onClick={() => setDeleteId(task.id)}><ActionIcon kind="delete" /></IconActionButton>
                </div>
              </li>
            })}
          </ul>
        )}
        {issue && <ValidationMessage>{issue}</ValidationMessage>}
        <div id="task-plan-panel" hidden={!open}>
        <TaskForm key={editingId ?? 'new'} challengeDuration={challengeDuration} form={form}
          onChange={onFormChange} onSubmit={submitTask} editing={Boolean(editingId)}
          onCancelEdit={resetForm} showErrors={validationRequested && (Boolean(editingId) || JSON.stringify(form) !== JSON.stringify(initialManualTaskForm))} />
        </div>
      </div>
      <Modal scope="content" size="compact" open={deleteId !== null} title="מחיקת משימה" onClose={closeDelete} footer={<>
        <Button type="button" variant="ghost" size="sm" onClick={closeDelete}>ביטול</Button>
        <Button type="button" variant="danger" size="sm" onClick={confirmDelete}>מחיקה</Button>
      </>}>האם למחוק את המשימה מהתוכנית?</Modal>
      <Modal scope="content" size="compact" open={replaceEditId !== null} title="מעבר לעריכת משימה" onClose={closeReplaceEdit} footer={<>
        <Button type="button" variant="ghost" size="sm" onClick={closeReplaceEdit}>חזרה לטופס</Button>
        <Button type="button" variant="primary" size="sm" onClick={() => { if (replaceEditId) beginEdit(replaceEditId); closeReplaceEdit() }}>מעבר לעריכה</Button>
      </>}>יש שינויים שלא נוספו לתוכנית. המעבר יחליף את תוכן הטופס הנוכחי.</Modal>
    </section>
  )
}
