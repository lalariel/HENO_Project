import { useState } from 'react'
import type { FormEvent } from 'react'

function CreateChallenge() {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [goal, setGoal] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      const response = await fetch(
        'http://localhost:8000/challenges',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: name.trim(),
            description,
            goal,
          }),
        }
      )

      if (!response.ok) {
        throw new Error('Failed to create challenge')
      }

      setMessage('האתגר נוצר בהצלחה!')
      setName('')
      setDescription('')
      setGoal('')
    } catch {
      setMessage('שגיאה ביצירת האתגר. נסי שוב.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section dir="rtl">
      <h2>יצירת אתגר חדש</h2>

      <form onSubmit={handleSubmit}>
        <div>
          <label>שם האתגר</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div>
          <label>תיאור האתגר</label>
          <textarea
            value={description}
            onChange={(e) =>
              setDescription(e.target.value)
            }
          />
        </div>

        <div>
          <label>מטרת האתגר</label>
          <textarea
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
          />
        </div>

        <button
          type="submit"
          disabled={loading || !name.trim()}
        >
          {loading ? 'שומר...' : 'יצירת אתגר'}
        </button>
      </form>

      <p>{message}</p>
    </section>
  )
}

export default CreateChallenge