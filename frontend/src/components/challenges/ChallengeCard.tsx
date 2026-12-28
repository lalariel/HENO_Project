import { useState } from 'react'
import { Tooltip } from '../ui'
import { coverFor } from '../../assets/images/challenges/covers'
import styles from './ChallengeCard.module.css'

export interface ChallengeCardData {
  id: string
  name: string
  description?: string | null
  goal?: string | null
  category?: string | null
  tags?: string[] | null
  status?: string
  challenge_type?: string
  start_date?: string | null
  end_date?: string | null
  duration_days?: number | null
  min_participants?: number | null
  max_participants?: number | null
}

export interface ChallengeCardProps {
  challenge: ChallengeCardData
  variant?: 'default' | 'gallery'
}

function dateText(date: string) {
  return date.slice(0, 10).split('-').reverse().join('.')
}

export function ChallengeCard({
  challenge: c,
  variant = 'default',
}: ChallengeCardProps) {
  const [details, setDetails] = useState(false)
  const label = details ? 'חזרה למטרה' : 'פרטים נוספים'

  const tags = [...new Set([
    c.category,
    ...(Array.isArray(c.tags) ? c.tags : []),
  ].map(item => item?.trim()).filter(Boolean))]

  const typeLabel =
    c.challenge_type === 'public'
      ? 'ציבורי'
      : c.challenge_type === 'group'
        ? 'קבוצתי'
        : c.challenge_type === 'private'
          ? 'פרטי'
          : ''

  const showParticipants =
    c.challenge_type === 'public' ||
    c.challenge_type === 'group'

  const hasGalleryMetadata =
    Boolean(typeLabel) ||
    c.duration_days != null ||
    (showParticipants &&
      (c.min_participants != null ||
        c.max_participants != null))

  return (
    <article
      className={
        variant === 'gallery'
          ? `${styles.card} ${styles.galleryCard}`
          : styles.card
      }
      dir="rtl"
    >
      <div className={styles.cover}>
        <img
          src={coverFor(c.category)}
          alt=""
          loading="lazy"
        />
      </div>

      <div className={styles.body}>
        <h3 title={c.name}>{c.name}</h3>

        {tags.length > 0 && (
          <div className={styles.tags}>
            {tags.map(tag => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
        )}

        {variant === 'gallery' && hasGalleryMetadata && (
          <dl className={styles.galleryMeta}>

            {typeLabel && (
              <div>
                <dt>סוג האתגר</dt>
                <dd>{typeLabel}</dd>
              </div>
            )}

            {c.duration_days != null && (
              <div>
                <dt>משך האתגר</dt>
                <dd>{c.duration_days} ימים</dd>
              </div>
            )}

            {showParticipants &&
              c.min_participants != null && (
                <div>
                  <dt>מינימום משתתפים</dt>
                  <dd>{c.min_participants}</dd>
                </div>
              )}

            {showParticipants &&
              c.max_participants != null && (
                <div>
                  <dt>מקסימום משתתפים</dt>
                  <dd>{c.max_participants}</dd>
                </div>
              )}

          </dl>
        )}

        <div
          className={styles.content}
          aria-live="polite"
        >
          <div className={styles.action}>
            <Tooltip label={label} position="top">
              <button
                type="button"
                aria-label={label + ' · ' + c.name}
                onClick={() => setDetails(value => !value)}
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                  aria-hidden="true"
                >
                  {details ? (
                    <path d="M15 5l6 6-6 6m6-6H9a6 6 0 0 0-6 6v2"/>
                  ) : (
                    <>
                      <circle cx="12" cy="12" r="9"/>
                      <path d="M12 7.5v.2M11 11h1v5h1"/>
                    </>
                  )}
                </svg>
              </button>
            </Tooltip>
          </div>

          <div key={details ? 'details' : 'goal'}>
            <strong>
              {details ? 'על האתגר' : 'מטרת האתגר'}
            </strong>

            <p>
              {details
                ? c.description || 'טרם נוסף תיאור'
                : c.goal || 'טרם הוגדרה מטרה'}
            </p>

            {details && (
              <div className={styles.dates}>

                {c.start_date && (
                  <span>
                    התחלה{' '}
                    <bdi dir="ltr">
                      {dateText(c.start_date)}
                    </bdi>
                  </span>
                )}

                {c.end_date && (
                  <span>
                    סיום{' '}
                    <bdi dir="ltr">
                      {dateText(c.end_date)}
                    </bdi>
                  </span>
                )}

                {variant !== 'gallery' &&
                  c.duration_days != null && (
                    <span>
                      משך · {c.duration_days} ימים
                    </span>
                  )}

              </div>
            )}

          </div>
        </div>
      </div>
    </article>
  )
}