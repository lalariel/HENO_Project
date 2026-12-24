import { useState } from 'react'
import { getSession } from '../services/authService'
import {
  Button,
  Card,
  Input,
  Modal,
  TargetLoader,
} from './ui'
import {
  ChallengeCard,
  type ChallengeCardData,
} from './challenges/ChallengeCard'
import styles from './GetChallenges.module.css'

const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:8000'

interface Challenge extends ChallengeCardData {
  created_at?: string
}

function GetChallenges() {
  const [challenges, setChallenges] = useState<Challenge[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [hasLoaded, setHasLoaded] = useState(false)
  const [selected, setSelected] = useState<Challenge | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Challenge | null>(null)
  const [editName, setEditName] = useState('')
  const [editDescription, setEditDescription] = useState('')
  const [editGoal, setEditGoal] = useState('')
  const [actionLoading, setActionLoading] = useState(false)
  const [actionMessage, setActionMessage] = useState('')

  const fetchChallenges = async () => {
    if (loading) return
    setLoading(true)
    setError('')
    setHasLoaded(false)

    try {
      const session = await getSession()
      const token = session?.access_token

      if (!token) {
        setError('כדי לצפות באתגרים יש להתחבר למערכת')
        return
      }

      const response = await fetch(`${API_URL}/challenges`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (response.status === 401) {
        setError('כדי לצפות באתגרים יש להתחבר למערכת')
        return
      }

      if (!response.ok) {
        throw new Error('Failed to fetch')
      }

      const data: Challenge[] = await response.json()
      setChallenges(data)
      setHasLoaded(true)
    } catch {
      setError('אירעה שגיאה בטעינת האתגרים. נסו שוב.')
    } finally {
      setLoading(false)
    }
  }

  const openEdit = (challenge: Challenge) => {
    setSelected(challenge)
    setEditName(challenge.name)
    setEditDescription(challenge.description ?? '')
    setEditGoal(challenge.goal ?? '')
    setActionMessage('')
  }

  const saveEdit = async () => {
    if (!selected) return
    setActionLoading(true)
    setActionMessage('')

    try {
      const session = await getSession()
      const token = session?.access_token
      if (!token) throw new Error('Missing session')

      const updateData: Record<string, string> = {}
      if (editName !== selected.name) updateData.name = editName
      if (editDescription !== (selected.description ?? '')) {
        updateData.description = editDescription
      }
      if (editGoal !== (selected.goal ?? '')) {
        updateData.goal = editGoal
      }

      const response = await fetch(
        `${API_URL}/challenges/${encodeURIComponent(selected.id)}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(updateData),
        },
      )

      if (!response.ok) throw new Error('Failed to update')

      setChallenges((items) =>
        items.map((item) =>
          item.id === selected.id
            ? {
                ...item,
                name: editName,
                description: editDescription,
                goal: editGoal,
              }
            : item,
        ),
      )
      setSelected(null)
    } catch {
      setActionMessage('לא ניתן לשמור את השינויים. נסו שוב.')
    } finally {
      setActionLoading(false)
    }
  }

  const deleteChallenge = async () => {
    if (!deleteTarget) return
    setActionLoading(true)
    setActionMessage('')

    try {
      const session = await getSession()
      const token = session?.access_token
      if (!token) throw new Error('Missing session')

      const response = await fetch(
        `${API_URL}/challenges/${encodeURIComponent(deleteTarget.id)}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        },
      )

      if (!response.ok) throw new Error('Failed to delete')

      setChallenges((items) =>
        items.filter((item) => item.id !== deleteTarget.id),
      )
      setDeleteTarget(null)
    } catch {
      setActionMessage('לא ניתן למחוק את האתגר. נסו שוב.')
    } finally {
      setActionLoading(false)
    }
  }

  return (
    <section className={styles.section} dir="rtl">
      <Card
        as="div"
        variant="elevated"
        padding="lg"
        className={styles.intro}
      >
        <div className={styles.introHeader}>
          <div>
            <h2>רשימת האתגרים</h2>
            <p>גלו את האתגרים שלכם והמשיכו להגיע רחוק.</p>
          </div>
          <Button
            type="button"
            variant="primary"
            loading={loading}
            onClick={fetchChallenges}
          >
            הצגת אתגרים
          </Button>
        </div>
      </Card>

      {loading ? (
        <div className={styles.loading} aria-busy="true">
          <TargetLoader state="loading" />
          <span>טוען אתגרים...</span>
        </div>
      ) : null}

      {error ? (
        <div className={styles.error} role="alert">
          {error}
          <Button type="button" variant="outline" onClick={fetchChallenges}>
            ניסיון נוסף
          </Button>
        </div>
      ) : null}

      {hasLoaded && challenges.length === 0 ? (
        <p className={styles.empty} role="status">
          עדיין אין אתגרים להצגה
        </p>
      ) : null}

      {challenges.length > 0 ? (
        <div className={styles.grid}>
          {challenges.map((challenge) => (
            <ChallengeCard
              key={challenge.id}
              challenge={challenge}
              onEdit={openEdit}
              onDelete={(item) => setDeleteTarget(item)}
            />
          ))}
        </div>
      ) : null}

      <Modal
        open={Boolean(selected)}
        title="עריכת אתגר"
        onClose={() => setSelected(null)}
        footer={
          <>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setSelected(null)}
            >
              ביטול
            </Button>
            <Button
              type="button"
              variant="primary"
              loading={actionLoading}
              onClick={saveEdit}
            >
              שמירת שינויים
            </Button>
          </>
        }
      >
        {selected ? (
          <div className={styles.form}>
            <h3>{selected.name}</h3>
            <Input
              label="שם האתגר"
              value={editName}
              onChange={(event) => setEditName(event.target.value)}
              fullWidth
            />
            <Input
              label="תיאור"
              multiline
              rows={3}
              value={editDescription}
              onChange={(event) =>
                setEditDescription(event.target.value)
              }
              fullWidth
            />
            <Input
              label="מטרה"
              multiline
              rows={3}
              value={editGoal}
              onChange={(event) => setEditGoal(event.target.value)}
              fullWidth
            />
            {actionMessage ? (
              <p className={styles.actionMessage} role="alert">
                {actionMessage}
              </p>
            ) : null}
          </div>
        ) : null}
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        title="מחיקת אתגר"
        onClose={() => setDeleteTarget(null)}
        footer={
          <>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setDeleteTarget(null)}
            >
              ביטול
            </Button>
            <Button
              type="button"
              variant="danger"
              loading={actionLoading}
              onClick={deleteChallenge}
            >
              מחיקה
            </Button>
          </>
        }
      >
        {deleteTarget ? (
          <p>
            האם למחוק את האתגר <strong>{deleteTarget.name}</strong>?
          </p>
        ) : null}
        {actionMessage ? (
          <p className={styles.actionMessage} role="alert">
            {actionMessage}
          </p>
        ) : null}
      </Modal>
    </section>
  )
}

export default GetChallenges
