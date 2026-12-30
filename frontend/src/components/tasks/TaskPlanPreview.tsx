import type { ManualTaskItem } from '../../types/task'
import { countTaskOccurrences, getTaskStartDay } from '../../utils/manualTaskSchedule'
import { dateOnChallengeDay } from '../../utils/challengeDates'
import { TaskKindIcon } from './TaskKindIcon'
import styles from './TaskPlanPreview.module.css'

interface Props {
  tasks: readonly ManualTaskItem[]
  duration: number
  startDate?: string
  scrollable?: boolean
}

export function TaskPlanPreview({ tasks, duration, startDate, scrollable = false }: Props) {
  const sorted = [...tasks].sort((a, b) => getTaskStartDay(a) - getTaskStartDay(b))
  return (
    <section className={[styles.preview, scrollable && styles.scrollable].filter(Boolean).join(' ')} dir="rtl" aria-label="תצוגה מקדימה של תוכנית המשימות">
      <h3>{scrollable ? (tasks.length === 1 ? 'משימה אחת' : `${tasks.length} משימות`) : <>תוכנית המשימות <span>({tasks.length} משימות)</span></>}</h3>
      <div className={styles.listArea} tabIndex={scrollable ? 0 : undefined} role={scrollable ? 'region' : undefined} aria-label={scrollable ? 'רשימת משימות בתוכנית' : undefined}>
      {sorted.length === 0 ? <p>טרם נוספו משימות לתוכנית.</p> : (
        <ol className={styles.list}>
          {sorted.map(task => {
            const start = getTaskStartDay(task)
            const count = countTaskOccurrences(task, duration)
            const date = dateOnChallengeDay(startDate ?? '', start)
            const displayDate = date ? date.split('-').reverse().join('/') : ''
            const frequency = task.frequency === 'once' ? 'ביצוע חד-פעמי' : task.frequency === 'daily' ? 'בכל יום' : task.frequency === 'weekly'
              ? `${task.timesPerWeek} פעמים בשבוע` : task.timesDuringChallenge === 1 ? 'פעם אחת במהלך האתגר' : `${task.timesDuringChallenge} פעמים במהלך האתגר`
            return (
              <li key={task.id} className={styles.item}>
                <span className={styles.day}>{task.frequency === 'once' ? 'ביום' : 'מיום'} {start}{displayDate && <><br />{displayDate}</>}</span>
                <span className={styles.icon}><TaskKindIcon kind={task.kind} /></span>
                <div className={styles.details}>
                  <strong>{task.title}</strong>
                  {task.description && <p>{task.description}</p>}
                  <div className={styles.meta}>
                    <span>{frequency}</span>
                    {task.kind === 'quantitative' && <span>{task.target ?? ''} {task.unit}</span>}
                    {(task.frequency === 'weekly' || task.frequency === 'daily') && count !== null && count > 1 && <span>סה״כ {count} ביצועים בתקופה</span>}
                  </div>
                </div>
              </li>
            )
          })}
        </ol>
      )}
      {sorted.some(task => task.frequency === 'weekly' || task.frequency === 'challenge') && (
        <p className={styles.note}>משימות בתדירות גמישה אינן משויכות ליום קבוע. בשבוע חלקי סך הביצועים מוגבל לפי מספר הימים הזמינים.</p>
      )}
      </div>
    </section>
  )
}
