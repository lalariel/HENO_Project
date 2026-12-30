import { Button, TargetLoader } from '../ui'
import {
  ChallengeCard,
  type ChallengeCardData,
} from './ChallengeCard'
import styles from './ChallengeGallery.module.css'

interface ChallengeGalleryProps {
  challenges: ChallengeCardData[]
  totalCount: number
  loading: boolean
  hasLoaded: boolean
  error: string
  hit: boolean
  onRetry: () => void
}

export function ChallengeGallery({
  challenges,
  totalCount,
  loading,
  hasLoaded,
  error,
  hit,
  onRetry,
}: ChallengeGalleryProps) {
  return (
    <section
      className={styles.gallery}
      aria-label="גלריית האתגרים"
      aria-busy={loading}
      dir="rtl"
    >
      {loading ? (
        <div className={styles.loading} role="status">
          <TargetLoader
            state={hit ? 'success' : 'loading'}
            aria-hidden="true"
          />
          <span>
            {hit ? 'האתגרים נטענו' : 'טוען את האתגרים...'}
          </span>
        </div>
      ) : error ? (
        <div className={styles.error}>
          <strong role="alert">לא הצלחנו לטעון את הגלריה</strong>
          <p>{error}</p>
          <Button
            type="button"
            variant="outline"
            onClick={onRetry}
          >
            ניסיון נוסף
          </Button>
        </div>
      ) : !hasLoaded ? (
        <div className={styles.empty} role="status">
          <p>
            האתגרים יוצגו לאחר השלמת החיבור לשרת.
          </p>
        </div>
      ) : challenges.length === 0 ? (
        <div className={styles.empty} role="status">
          <strong>
            {totalCount === 0
              ? 'אין עדיין אתגרים זמינים'
              : 'לא נמצאו אתגרים מתאימים'}
          </strong>
          <p>
            {totalCount === 0
              ? 'אתגרים חדשים יופיעו כאן לאחר פרסומם.'
              : 'נסי לשנות את תנאי החיפוש והסינון.'}
          </p>
        </div>
      ) : (
        <div className={styles.grid}>
          {challenges.map(challenge => (
            <ChallengeCard
              key={challenge.id}
              challenge={challenge}
              variant="gallery"
            />
          ))}
        </div>
      )}
    </section>
  )
}