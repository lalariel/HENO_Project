import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { getSession, onAuthStateChange, signOut } from './services/authService'
import DeleteChallenge from './components/DeleteChallenge'
import CreateChallenge from './components/CreateChallenge'
import GetChallenges from './components/GetChallenges'
import UpdateChallenge from './components/UpdateChallenge'
import Login from './components/Login'
import Register from './components/Register'

function App() {
  const [message, setMessage] = useState('טרם בוצעה בדיקה')
  const [session, setSession] = useState<Session | null>(null)
  const [isAuthLoading, setIsAuthLoading] = useState(true)
  const [authView, setAuthView] = useState<'login' | 'register'>('login')
  const [authError, setAuthError] = useState('')
  const [isSigningOut, setIsSigningOut] = useState(false)

  useEffect(() => {
    let isMounted = true

    const unsubscribe = onAuthStateChange((_event, nextSession) => {
      if (!isMounted) {
        return
      }

      setSession(nextSession)
      if (nextSession) {
        setAuthError('')
      }
      setIsAuthLoading(false)
    })

    getSession()
      .then((currentSession) => {
        if (isMounted) {
          setSession(currentSession)
          setIsAuthLoading(false)
        }
      })
      .catch(() => {
        if (isMounted) {
          setAuthError('לא ניתן לבדוק את מצב ההתחברות כרגע. נסו לרענן את הדף.')
          setIsAuthLoading(false)
        }
      })

    return () => {
      isMounted = false
      unsubscribe()
    }
  }, [])

  const handleAuthSuccess = (nextSession: Session) => {
    setSession(nextSession)
    setAuthError('')
  }

  const handleSignOut = async () => {
    setIsSigningOut(true)
    setAuthError('')

    try {
      const { error } = await signOut()
      if (error) {
        setAuthError('ההתנתקות נכשלה. נסו שוב.')
        return
      }

      setSession(null)
      setAuthView('login')
    } catch {
      setAuthError('ההתנתקות נכשלה. נסו שוב.')
    } finally {
      setIsSigningOut(false)
    }
  }

  if (isAuthLoading) {
    return (
      <div
        dir="rtl"
        style={{
          minHeight: '100vh',
          backgroundColor: '#f5f7fa',
          display: 'grid',
          placeItems: 'center',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          color: '#475569',
        }}
      >
        טוען מצב התחברות...
      </div>
    )
  }

  if (!session) {
    return (
      <div
        dir="rtl"
        style={{
          display: 'grid',
          minHeight: '100vh',
          backgroundColor: '#f5f7fa',
        }}
      >
        <div>
          {authError && <p role="alert">{authError}</p>}
          {authView === 'login' ? (
            <Login
              onSuccess={handleAuthSuccess}
              onSwitchToRegister={() => {
                setAuthError('')
                setAuthView('register')
              }}
            />
          ) : (
            <Register
              onSuccess={handleAuthSuccess}
              onSwitchToLogin={() => {
                setAuthError('')
                setAuthView('login')
              }}
            />
          )}
        </div>
      </div>
    )
  }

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
  const fullName = session.user.user_metadata?.full_name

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
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            marginBottom: '20px',
          }}
        >
          <div>
            <span>שלום, </span>
            {typeof fullName === 'string' && fullName.trim() ? (
              fullName.trim()
            ) : session.user.email ? (
              <span dir="ltr">{session.user.email}</span>
            ) : (
              'משתמשת מחוברת'
            )}
            {authError && (
              <p role="alert" style={{ color: '#b91c1c', margin: '8px 0 0' }}>
                {authError}
              </p>
            )}
          </div>
          <button
            type="button"
            disabled={isSigningOut}
            onClick={handleSignOut}
            style={{
              padding: '8px 18px',
              backgroundColor: '#fff',
              color: '#334155',
              border: '1px solid #cbd5e1',
              borderRadius: '6px',
              cursor: isSigningOut ? 'not-allowed' : 'pointer',
              fontSize: '14px',
            }}
          >
            {isSigningOut ? 'מתנתקים...' : 'התנתקות'}
          </button>
        </div>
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