import { useState } from 'react'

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
      const response = await fetch('http://localhost:8000/challenges')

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
    <div style={{ marginTop: '30px', borderTop: '1px solid #ccc', paddingTop: '20px' }}>
      <h3>רשימת אתגרים (GET)</h3>

      <button onClick={fetchChallenges} disabled={loading}>
        {loading ? 'טוען...' : 'הצג אתגרים'}
      </button>

      {status && <p>{status}</p>}

      {challenges.length > 0 && (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {challenges.map((challenge) => (
            <li
              key={challenge.id}
              style={{
                border: '1px solid #ddd',
                borderRadius: '8px',
                padding: '12px',
                marginBottom: '10px',
              }}
            >
              <strong>{challenge.name}</strong>
              <p><strong>תיאור:</strong> {challenge.description}</p>
              <p><strong>מטרה:</strong> {challenge.goal}</p>
              <small style={{ color: '#666' }}>מזהה: {challenge.id}</small>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default GetChallenges