import { useState } from 'react'
import { Button } from './ui'

const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:8000'

interface Challenge {
  id: string
  name: string
  description: string
  goal: string
  created_at: string
}

function GetChallenges() {
  const [challenges, setChallenges] = useState<Challenge[]>([])
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(false)

  const fetchChallenges = async () => {
    setLoading(true)
    setStatus('טוען אתגרים...')

    try {
      const response = await fetch(`${API_URL}/challenges`)

      if (!response.ok) {
        throw new Error('Failed to fetch')
      }

      const data: Challenge[] = await response.json()
      setChallenges(data)
      setStatus(data.length === 0 ? 'אין אתגרים להצגה כרגע.' : `נמצאו ${data.length} אתגרים:`)
    } catch {
      setStatus('שגיאה בשליפת האתגרים מהשרת')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ marginTop: '30px', borderTop: '1px solid var(--color-border-subtle)', paddingTop: '20px' }}>
      <h3>רשימת אתגרים (GET)</h3>

      <Button
        type="button"
        variant="primary"
        loading={loading}
        onClick={fetchChallenges}
      >
        הצג אתגרים
      </Button>

      {status && <p>{status}</p>}

      {challenges.length > 0 && (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {challenges.map((challenge) => (
            <li
              key={challenge.id}
              style={{
                border: '1px solid var(--color-border-subtle)',
                borderRadius: '8px',
                padding: '12px',
                marginBottom: '10px',
              }}
            >
              <strong>{challenge.name}</strong>
              <p><strong>תיאור:</strong> {challenge.description}</p>
              <p><strong>מטרה:</strong> {challenge.goal}</p>
              <small style={{ color: 'var(--color-text-muted)' }}>מזהה: {challenge.id}</small>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default GetChallenges