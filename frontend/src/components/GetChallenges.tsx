import PageCard from './PageCard'
import { useEffect, useState } from 'react'
import { getSession } from '../services/authService'
import {
  Button,
  Select,
  Tooltip,
  Input,
  TargetLoader,
} from './ui'
import {
  ChallengeCard,
  type ChallengeCardData,
} from './challenges/ChallengeCard'
import { ChallengeGallery } from './challenges/ChallengeGallery'
import styles from './GetChallenges.module.css'

const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:8000'

interface Challenge extends ChallengeCardData {
  created_at?: string
}

type Props = {
  discover: boolean
  onCreate: () => void
}

function GetChallenges({ discover, onCreate }: Props) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [kind, setKind] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [challenges, setChallenges] = useState<Challenge[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [hasLoaded, setHasLoaded] = useState(false)
  const [hit, setHit] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    let timer: number | undefined

    async function load() {
      try {
        const token = (await getSession())?.access_token

        if (signal.aborted) return
        if (!token) throw new Error('auth')

        // AB#120 - Choose endpoint according to screen.
        const endpoint = discover
          ? '/challenges/published'
          : '/challenges'

        const response = await fetch(API_URL + endpoint, {
          method: 'GET',
          signal,
          headers: {
            Authorization: 'Bearer ' + token,
          },
        })

        if (response.status === 401) throw new Error('auth')
        if (!response.ok) throw new Error('fetch')

        const data = await response.json()

        if (!Array.isArray(data)) throw new Error('format')

        if (
          discover &&
          !data.every(
            item =>
              item !== null &&
              typeof item === 'object' &&
              typeof item.id === 'string' &&
              typeof item.name === 'string'
          )
        ) {
          throw new Error('format')
        }

        if (!signal.aborted) {
          const finish = () => {
            if (signal.aborted) return

            setChallenges(data)
            setHasLoaded(true)
            setHit(false)
            setLoading(false)
          }

          if (
            window.matchMedia(
              '(prefers-reduced-motion: reduce)'
            ).matches
          ) {
            finish()
          } else {
            setHit(true)
            timer = window.setTimeout(finish, 600)
          }
        }
      } catch (err) {
        if (!signal.aborted) {
          setError(
            err instanceof Error && err.message === 'auth'
              ? 'יש להתחבר מחדש כדי לצפות באתגרים.'
              : 'טעינת האתגרים נכשלה.'
          )

          setHit(false)
          setLoading(false)
        }
      }
    }

    void load()

    return () => {
      controller.abort()
      window.clearTimeout(timer)
    }
  }, [discover, attempt])

  function fetchChallenges() {
    setLoading(true)
    setError('')
    setHit(false)
    setAttempt(value => value + 1)
  }

  function field(item: Challenge, key: string): string {
    const value: unknown = Reflect.get(item, key)
    return typeof value === 'string' ? value.trim() : ''
  }

  const categories = [
    ...new Set(
      challenges.map(c => field(c, 'category')).filter(Boolean)
    ),
  ].sort((a, b) => a.localeCompare(b, 'he'))

  const hasType = challenges.some(
    c => field(c, 'challenge_type')
  )

  const filtered = challenges.filter(
    c =>
      c.name.toLowerCase().includes(query.trim().toLowerCase()) &&
      (!category || field(c, 'category') === category) &&
      (!kind || field(c, 'challenge_type') === kind)
  )

  const disabled = discover
    ? loading || !hasLoaded || Boolean(error)
    : !hasLoaded

  return (
    <PageCard
      mode={discover ? 'discover' : 'mine'}
      onAction={onCreate}
      filters={
        <div className="ct-filters">
          <Input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            aria-label="חיפוש לפי שם האתגר"
            placeholder="חיפוש לפי שם האתגר"
            disabled={disabled}
            fullWidth
          />

          <Select
            aria-label="סוג האתגר"
            value={kind}
            disabled={disabled || !hasType}
            onChange={e => setKind(e.target.value)}
            fullWidth
            options={[
              { value: '', label: 'כל סוגי האתגרים' },
              { value: 'public', label: 'ציבורי' },
              { value: 'group', label: 'קבוצתי' },
              { value: 'private', label: 'פרטי' },
            ]}
          />

          <Select
            aria-label="קטגוריה"
            value={category}
            disabled={disabled || !categories.length}
            onChange={e => setCategory(e.target.value)}
            fullWidth
            options={[
              { value: '', label: 'כל הקטגוריות' },
              ...categories.map(value => ({
                value,
                label: value,
              })),
            ]}
          />

          <div className="ct-clear">
            <Tooltip label="ניקוי סינון" position="top">
              <button
                type="button"
                aria-label="ניקוי סינון"
                disabled={disabled}
                onClick={() => {
                  setQuery('')
                  setCategory('')
                  setKind('')
                }}
              >
                <svg
                  width="21"
                  height="21"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M21 4H3l7 9v6l4 2v-8l1-1M17 15l5 5m0-5-5 5"/>
                </svg>
              </button>
            </Tooltip>
          </div>

          {hasLoaded && (!discover || !disabled) && (
            <small role="status">
              {filtered.length} מתוך {challenges.length}
            </small>
          )}
        </div>
      }
    >
      <div
        className="ct-scroll"
        tabIndex={0}
        role="region"
        aria-label="תוצאות"
      >
        {discover ? (
          <ChallengeGallery
            challenges={filtered}
            totalCount={challenges.length}
            loading={loading}
            hasLoaded={hasLoaded}
            error={error}
            hit={hit}
            onRetry={fetchChallenges}
          />
        ) : (
          <>
            {hasLoaded &&
              challenges.length > 0 &&
              !filtered.length && (
                <p className={styles.empty}>
                  לא נמצאו אתגרים שתואמים לסינון.
                </p>
              )}

            {loading && (
              <div className={styles.loading} role="status">
                <TargetLoader
                  state={hit ? 'success' : 'loading'}
                  aria-hidden="true"
                />
                <span>
                  {hit
                    ? 'האתגרים נטענו'
                    : 'טוען אתגרים…'}
                </span>
              </div>
            )}

            {error && (
              <div className={styles.error} role="alert">
                {error}
                <Button
                  type="button"
                  variant="outline"
                  onClick={fetchChallenges}
                >
                  ניסיון נוסף
                </Button>
              </div>
            )}

            {hasLoaded && challenges.length === 0 && (
              <p className={styles.empty} role="status">
                עדיין אין אתגרים להצגה
              </p>
            )}

            {filtered.length > 0 && (
              <div className={styles.grid}>
                {filtered.map(challenge => (
                  <ChallengeCard
                    key={challenge.id}
                    challenge={challenge}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </PageCard>
  )
}

export default GetChallenges