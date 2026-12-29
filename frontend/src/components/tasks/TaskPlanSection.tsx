import { useState } from 'react'
import type { ManualTaskData } from '../../types/task'
import { Button } from '../ui'
import { TaskForm } from './TaskForm'
import styles from './TaskPlanSection.module.css'

interface TaskPlanSectionProps {
  challengeDuration?: number
  challengeStartDate?: string
  challengeEndDate?: string
  onTaskSubmit: (task: ManualTaskData) => void
}

export function TaskPlanSection({
  challengeDuration,
  challengeStartDate,
  challengeEndDate,
  onTaskSubmit,
}: TaskPlanSectionProps) {
  const [expanded, setExpanded] = useState(false)
  const [formOpen, setFormOpen] = useState(false)

  const handleTaskSubmit = (task: ManualTaskData) => {
    onTaskSubmit(task)
    setFormOpen(false)
  }

  return (
    <section className={styles.section}>
      <button
        type="button"
        className={styles.header}
        aria-expanded={expanded}
        aria-controls="task-plan-panel"
        onClick={() => setExpanded((value) => !value)}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="4" width="18" height="16" rx="3" />
          <path d="M8 2v4m8-4v4M3 9h18M8 13h3m-3 4h6" />
        </svg>
        בניית תוכנית משימות
        <svg
          className={`${styles.chevron} ${expanded ? styles.expanded : ''}`}
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {expanded ? (
        <div id="task-plan-panel" className={styles.panel}>
          <div className={styles.addRow}>
            <Button
              type="button"
              variant="outline"
              onClick={() => setFormOpen(true)}
            >
              הוספת משימה
            </Button>
          </div>
          {formOpen ? (
            <TaskForm
              challengeDuration={challengeDuration}
              challengeStartDate={challengeStartDate}
              challengeEndDate={challengeEndDate}
              onSubmit={handleTaskSubmit}
              onCancel={() => setFormOpen(false)}
            />
          ) : null}
        </div>
      ) : null}
    </section>
  )
}
