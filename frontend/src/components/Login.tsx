import { useState } from 'react';
import type { FormEvent } from 'react';
import './Login.css';

interface LoginProps {
  onSwitchToRegister?: () => void;
}

function Login({ onSwitchToRegister }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
  };

  return (
    <div className="login-page" dir="rtl">
      <section className="login-card" aria-labelledby="login-title">
        <h1 className="login-title" id="login-title">
          התחברות
        </h1>
        <p className="login-description">הזינו אימייל וסיסמה כדי להתחבר</p>

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <div className="login-field">
            <label className="login-label" htmlFor="login-email">
              אימייל
            </label>
            <input
              className="login-input"
              id="login-email"
              name="email"
              type="email"
              dir="ltr"
              autoComplete="email"
              placeholder="name@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <div className="login-field">
            <label className="login-label" htmlFor="login-password">
              סיסמה
            </label>
            <input
              className="login-input"
              id="login-password"
              name="password"
              type="password"
              dir="ltr"
              autoComplete="current-password"
              placeholder="הקלידו סיסמה"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </div>

          <div className="login-message-area" />

          <button className="login-submit" type="submit">
            התחברות
          </button>
        </form>

        <p className="login-register-prompt">
          עדיין אין לכם חשבון?{' '}
          <button
            className="login-register-link"
            type="button"
            onClick={onSwitchToRegister}
            disabled={!onSwitchToRegister}
          >
            להרשמה
          </button>
        </p>
      </section>
    </div>
  );
}

export default Login;
