import { useState } from 'react'
import DeleteChallenge from './components/DeleteChallenge'
import CreateChallenge from './components/CreateChallenge'
import GetChallenges from './components/GetChallenges'
import UpdateChallenge from './components/UpdateChallenge'

function App() {
  const [message, setMessage] = useState('טרם בוצעה בדיקה')

  const checkBackend = async () => {
    setMessage('בודק חיבור...')

    try {
      const response = await fetch(
        'http://localhost:8000/health/database'
      )

      if (!response.ok) {
        throw new Error('Request failed')
      }

      const data = await response.json()

      setMessage(`החיבור לשרת ולבסיס הנתונים הצליח: ${data.database}`)
    } catch {
      setMessage('שגיאה בחיבור לשרת')
    }
  }

  return (
    <div dir="rtl" style={{ padding: '40px' }}>
      <h1>HENO</h1>
      <h2>בדיקת תשתית המערכת</h2>

      <button onClick={checkBackend}>
        בדיקת חיבור לשרת
      </button>

      <p>{message}</p>
      <GetChallenges />
      <DeleteChallenge />
      <hr />
<CreateChallenge />
      <UpdateChallenge />
    </div>
  )
}

export default App
