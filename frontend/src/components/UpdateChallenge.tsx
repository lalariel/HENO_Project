import { useState } from 'react'
import { Button } from './ui'

const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default function UpdateChallenge() {
  const [id, setId] = useState('')
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [goal, setGoal] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const updateChallenge = async () => {
    if (!id.trim()) {
      setMessage('יש להזין מזהה אתגר')
      return
    }

    const updateData: {
      name?: string
      description?: string
      goal?: string
    } = {}

    if (name.trim()) {
      updateData.name = name.trim()
    }

    if (description.trim()) {
      updateData.description = description.trim()
    }

    if (goal.trim()) {
      updateData.goal = goal.trim()
    }

    if (Object.keys(updateData).length === 0) {
      setMessage('יש להזין לפחות שדה אחד לעדכון')
      return
    }

    setLoading(true)
    setMessage('')

    try {
      const response = await fetch(
        `${API_URL}/challenges/${encodeURIComponent(id.trim())}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(updateData)
        }
      )

      if (response.ok) {
        setMessage('האתגר עודכן בהצלחה!')
        setId('')
        setName('')
        setDescription('')
        setGoal('')
      } else if (response.status === 404) {
        setMessage('האתגר לא נמצא')
      } else if (response.status === 422) {
        setMessage('מזהה האתגר או הנתונים אינם תקינים')
      } else if (response.status === 400) {
        setMessage('לא נשלחו שדות לעדכון')
      } else {
        setMessage('שגיאה בעדכון האתגר')
      }
    } catch {
      setMessage('שגיאה בחיבור לשרת')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section dir="rtl">
      <h2>עדכון אתגר (PATCH)</h2>

      <p>יש למלא רק את השדות שברצונך לעדכן</p>

      <div>
        <input
          type="text"
          placeholder="הזיני מזהה אתגר"
          aria-label="מזהה אתגר"
          value={id}
          onChange={(e) => setId(e.target.value)}
          disabled={loading}
        />
      </div>

      <div>
        <input
          type="text"
          placeholder="שם חדש"
          aria-label="שם חדש"
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={loading}
        />
      </div>

      <div>
        <input
          type="text"
          placeholder="תיאור חדש"
          aria-label="תיאור חדש"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          disabled={loading}
        />
      </div>

      <div>
        <input
          type="text"
          placeholder="מטרה חדשה"
          aria-label="מטרה חדשה"
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
          disabled={loading}
        />
      </div>

      <Button
        type="button"
        variant="primary"
        onClick={updateChallenge}
        loading={loading}
      >
        עדכון אתגר
      </Button>

      <p role="status">{message}</p>
    </section>
  )
}