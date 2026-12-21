import { useState } from 'react';
import type { FormEvent } from 'react';
import type { SignUpCredentials } from '../services/authService';
import './Register.css';

interface RegisterProps {
  onSubmit?: (credentials: SignUpCredentials) => Promise<void> | void;
  onSwitchToLogin?: () => void;
}

function Register({ onSubmit, onSwitchToLogin }: RegisterProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage('');

    if (password !== confirmPassword) {
      setErrorMessage('הסיסמאות אינן תואמות.');
      return;
    }

    if (!onSubmit) {
      return;
    }

    setIsSubmitting(true);

    try {
      await onSubmit({ fullName, email, password });
    } catch {
      setErrorMessage('ההרשמה נכשלה. נסו שוב.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="register-page" dir="rtl">
      <section className="register-card" aria-labelledby="register-title">
        <h1 className="register-title" id="register-title">
          יצירת חשבון
        </h1>
        <p className="register-description">מלאו את הפרטים כדי להירשם</p>

        <form className="register-form" onSubmit={handleSubmit}>
          <div className="register-field">
            <label className="register-label" htmlFor="register-full-name">
              שם מלא
            </label>
            <input
              className="register-input"
              id="register-full-name"
              name="fullName"
              type="text"
              autoComplete="name"
              placeholder="השם המלא שלך"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              required
              disabled={isSubmitting}
            />
          </div>

          <div className="register-field">
            <label className="register-label" htmlFor="register-email">
              אימייל
            </label>
            <input
              className="register-input"
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="name@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              disabled={isSubmitting}
            />
          </div>

          <div className="register-field">
            <label className="register-label" htmlFor="register-password">
              סיסמה
            </label>
            <input
              className="register-input"
              id="register-password"
              name="password"
              type="password"
              autoComplete="new-password"
              placeholder="בחרו סיסמה"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              disabled={isSubmitting}
            />
          </div>

          <div className="register-field">
            <label className="register-label" htmlFor="register-confirm-password">
              אימות סיסמה
            </label>
            <input
              className="register-input"
              id="register-confirm-password"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              placeholder="הקלידו את הסיסמה שוב"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
              disabled={isSubmitting}
            />
          </div>

          <p className="register-message" role="alert" aria-live="polite">
            {errorMessage}
          </p>

          <button className="register-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'נרשמים...' : 'הרשמה'}
          </button>
        </form>

        <p className="register-login-prompt">
          כבר יש לך חשבון?{' '}
          <button
            className="register-login-link"
            type="button"
            onClick={onSwitchToLogin}
            disabled={!onSwitchToLogin || isSubmitting}
          >
            להתחברות
          </button>
        </p>
      </section>
    </div>
  );
}

export default Register;
