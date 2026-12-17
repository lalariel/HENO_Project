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

  // סגנון אחיד לכרטיסיות כדי לשמור על מראה נקי
  const cardStyle = {
    backgroundColor: '#ffffff',
    borderRadius: '10px',
    padding: '20px 24px',
    marginBottom: '20px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
    border: '1px solid #eaeaea',
  }

  return (
    <div
      dir="rtl"
      style={{
        minHeight: '100vh',
        backgroundColor: '#f5f7fa',
        padding: '40px 20px',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        color: '#222',
      }}
    >
      <div style={{ maxWidth: '750px', margin: '0 auto' }}>
        <header style={{ textAlign: 'center', marginBottom: '30px' }}>
          <h1 style={{ margin: '0 0 8px 0', color: '#1a202c', letterSpacing: '1px' }}>
            HENO
          </h1>
          <p style={{ margin: 0, color: '#64748b' }}>ניהול אתגרים ובדיקת תשתית</p>
        </header>

        <section style={cardStyle}>
          <CreateChallenge />
        </section>

        <section style={cardStyle}>
          <GetChallenges />
        </section>

        <section style={cardStyle}>
          <UpdateChallenge />
        </section>

        <section style={cardStyle}>
          <DeleteChallenge />
        </section>

        <section style={{ ...cardStyle, backgroundColor: '#f8fafc', textAlign: 'center' }}>
          <h3 style={{ marginTop: 0 }}>בדיקת תשתית המערכת</h3>
          <button
            onClick={checkBackend}
            style={{
              padding: '8px 18px',
              backgroundColor: '#2563eb',
              color: '#fff',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px',
            }}
          >
            בדיקת חיבור לשרת
          </button>
          <p style={{ marginBottom: 0, marginTop: '12px', color: '#475569' }}>
            {message}
          </p>
        </section>
      </div>
    </div>
  )
}

export default App