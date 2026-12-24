import { BrandLogo, Button, Card } from '../ui'
import styles from './ChallengeCard.module.css'

export interface ChallengeCardData {
  id: string
  name: string
  description?: string
  goal?: string
  category?: string
  status?: string
  start_date?: string
  end_date?: string
  min_participants?: number
  max_participants?: number
}

export interface ChallengeCardProps {
  challenge: ChallengeCardData
  onEdit?: (challenge: ChallengeCardData) => void
  onDelete?: (challenge: ChallengeCardData) => void
  demo?: boolean
}

export function ChallengeCard({
  challenge,
  onEdit,
  onDelete,
}: ChallengeCardProps) {
  const dates = [challenge.start_date, challenge.end_date]
    .filter(Boolean)
    .join(' – ')

  return (
    <Card
      as="article"
      variant="elevated"
      padding="md"
      className={styles.card}
    >
      <div className={styles.header}>
        <BrandLogo variant="icon" size="small" />
        <div>
          <h3>{challenge.name}</h3>
          {challenge.category ? (
            <span className={styles.category}>
              {challenge.category}
            </span>
          ) : null}
        </div>
        {challenge.status ? (
          <span className={styles.badge}>{challenge.status}</span>
        ) : null}
      </div>

      {challenge.description ? (
        <p className={styles.description}>{challenge.description}</p>
      ) : null}

      {challenge.goal ? (
        <p className={styles.goal}>
          <strong>מטרה:</strong> {challenge.goal}
        </p>
      ) : null}

      <div className={styles.meta}>
        {dates ? <span>{dates}</span> : null}
        {challenge.max_participants ? (
          <span>עד {challenge.max_participants} משתתפים</span>
        ) : null}
      </div>

      {onEdit || onDelete ? (
        <div className={styles.actions}>
          {onEdit ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onEdit(challenge)}
            >
              עריכה
            </Button>
          ) : null}
          {onDelete ? (
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={() => onDelete(challenge)}
            >
              מחיקה
            </Button>
          ) : null}
        </div>
      ) : null}
    </Card>
  )
}
