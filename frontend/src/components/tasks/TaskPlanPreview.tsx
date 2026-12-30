import type { ManualTaskItem } from '../../types/task'
import { countTaskOccurrences, getTaskStartDay } from '../../utils/manualTaskSchedule'
import { dateOnChallengeDay } from '../../utils/challengeDates'
import { TaskKindIcon } from './TaskKindIcon'
import styles from './TaskPlanPreview.module.css'

interface Props {
  tasks: readonly ManualTaskItem[]
  duration: number
  startDate?: string
}

export function TaskPlanPreview({ tasks, duration, startDate }: Props) {
  const sorted = [...tasks].sort((a, b) => getTaskStartDay(a) - getTaskStartDay(b))
  return (
    <section className={styles.preview} dir="rtl" aria-label="תצוגה מקדימה של תוכנית המשימות">
      <h3>תוכנית המשימות <span>({tasks.length} משימות)</span></h3>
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
                  <span>{frequency}{task.kind === 'quantitative' ? ` · ${task.target ?? ''} ${task.unit ?? ''}` : ''}</span>
                  {count !== null && <span>{count === 1 ? 'ביצוע אחד מתוכנן' : `${count} ביצועים מתוכננים`}{task.frequency !== 'once' && ` · עד יום ${duration}`}</span>}
                </div>
              </li>
            )
          })}
        </ol>
      )}
      {sorted.some(task => task.frequency === 'weekly' || task.frequency === 'challenge') && (
        <p className={styles.note}>משימות גמישות אינן משויכות ליום ביצוע קבוע. בשבוע חלקי מספר הביצועים מוגבל לימים הזמינים.</p>
      )}
    </section>
  )
}
