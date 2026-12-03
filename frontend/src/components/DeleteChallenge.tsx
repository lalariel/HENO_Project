import { useState } from 'react'

export default function DeleteChallenge() {
  const [id, setId] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const deleteChallenge = async () => {
    if (!id.trim()) {
      setMessage('יש להזין מזהה אתגר')
      return
    }

    if (!window.confirm('האם למחוק את האתגר?')) {
      return
    }

    setLoading(true)

    try {
      const response = await fetch(
        `http://localhost:8000/challenges/${encodeURIComponent(id.trim())}`,
        { method: 'DELETE' }
      )

      if (response.ok) {
        setMessage('האתגר נמחק בהצלחה!')
        setId('')
      } else if (response.status === 404) {
        setMessage('האתגר לא נמצא')
      } else if (response.status === 422) {
        setMessage('מזהה האתגר אינו תקין')
      } else {
        setMessage('שגיאה במחיקת האתגר')
      }
    } catch {
      setMessage('שגיאה בחיבור לשרת')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section dir="rtl">
      <h2>מחיקת אתגר</h2>

      <input
        type="text"
        placeholder="הזיני מזהה אתגר"
        value={id}
        onChange={(e) => setId(e.target.value)}
      />

      <button
        onClick={deleteChallenge}
        disabled={loading}
      >
        {loading ? 'מוחק...' : 'מחיקת אתגר'}
      </button>

      <p>{message}</p>
    </section>
  )
}