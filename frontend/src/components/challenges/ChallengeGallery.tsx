import {
  ChallengeCard,
  type ChallengeCardData,
} from './ChallengeCard'
import styles from './ChallengeGallery.module.css'

interface ChallengeGalleryProps {
  challenges: ChallengeCardData[]
}

export function ChallengeGallery({
  challenges,
}: ChallengeGalleryProps) {
  return (
    <section
      className={styles.gallery}
      aria-label="גלריית האתגרים"
      dir="rtl"
    >
      <div className={styles.grid}>
        {challenges.map(challenge => (
          <ChallengeCard
            key={challenge.id}
            challenge={challenge}
            variant="gallery"
          />
        ))}
      </div>
    </section>
  )
}