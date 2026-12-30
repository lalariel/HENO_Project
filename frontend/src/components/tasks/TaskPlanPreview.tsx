import type { ManualTaskItem } from '../../types/task'
import { countTaskOccurrences, getTaskStartDay } from '../../utils/manualTaskSchedule'
import { TaskKindIcon } from './TaskKindIcon'
import styles from './TaskPlanPreview.module.css'

interface Props {
  tasks: readonly ManualTaskItem[]
  duration: number
}

export function TaskPlanPreview({ tasks, duration }: Props) {
  const sorted = [...tasks].sort((a, b) => getTaskStartDay(a) - getTaskStartDay(b))
  return (
    <section className={styles.preview} dir="rtl" aria-label="תצוגה מקדימה של תוכנית המשימות">
      <h3>תוכנית המשימות <span>({tasks.length} משימות)</span></h3>
      {sorted.length === 0 ? <p>טרם נוספו משימות לתוכנית.</p> : (
        <ol className={styles.list}>
          {sorted.map(task => {
            const start = getTaskStartDay(task)
            const count = countTaskOccurrences(task, duration)
            const frequency = task.frequency === 'daily' ? 'בכל יום' : task.frequency === 'weekly'
              ? `${task.timesPerWeek} פעמים בשבוע` : `${task.timesDuringChallenge} פעמים במהלך האתגר`
            return (
              <li key={task.id} className={styles.item}>
                <span className={styles.day}>מיום {start}</span>
                <span className={styles.icon}><TaskKindIcon kind={task.kind} /></span>
                <div className={styles.details}>
                  <strong>{task.title}</strong>
                  {task.description && <p>{task.description}</p>}
                  <span>{frequency}{task.kind === 'quantitative' ? ` · ${task.target ?? ''} ${task.unit ?? ''}` : ''}</span>
                  {count !== null && <span>{count} ביצועים מתוכננים · עד יום {duration}</span>}
                </div>
              </li>
            )
          })}
        </ol>
      )}
      {sorted.some(task => task.frequency !== 'daily') && (
        <p className={styles.note}>משימות גמישות אינן משויכות ליום ביצוע קבוע. בשבוע חלקי מספר הביצועים מוגבל לימים הזמינים.</p>
      )}
    </section>
  )
}
