import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Session } from '@supabase/supabase-js';
import { signIn } from '../services/authService';
import './Login.css';

interface LoginProps {
  onSuccess?: (session: Session) => void;
  onSwitchToRegister?: () => void;
}

function isNetworkError(error: unknown): boolean {
  if (error instanceof TypeError) {
    return true;
  }

  if (typeof error !== 'object' || error === null || !('message' in error)) {
    return false;
  }

  const message = error.message;
  return (
    typeof message === 'string' &&
    /fetch|network|connection|internet|load failed/i.test(message)
  );
}

function getLoginErrorMessage(error: unknown): string {
  const details =
    typeof error === 'object' && error !== null
      ? (error as { code?: unknown; status?: unknown; message?: unknown })
      : {};
  const code = typeof details.code === 'string' ? details.code.toLowerCase() : '';
  const status = typeof details.status === 'number' ? details.status : undefined;
  const message = typeof details.message === 'string' ? details.message.toLowerCase() : '';

  if (
    code === 'invalid_credentials' ||
    code === 'invalid_grant' ||
    message.includes('invalid login credentials') ||
    message.includes('invalid email or password')
  ) {
    return 'האימייל או הסיסמה אינם נכונים.';
  }

  if (code === 'email_not_confirmed' || message.includes('email not confirmed')) {
    return 'כתובת האימייל עדיין לא אומתה. בדקו את תיבת הדואר ונסו שוב.';
  }

  if (
    code === 'validation_failed' ||
    code === 'email_address_invalid' ||
    message.includes('invalid email') ||
    (message.includes('email address') && message.includes('invalid'))
  ) {
    return 'כתובת האימייל אינה תקינה.';
  }

  if (
    status === 429 ||
    message.includes('rate limit') ||
    message.includes('too many requests')
  ) {
    return 'בוצעו יותר מדי ניסיונות. נסו שוב בעוד מספר דקות.';
  }

  if (isNetworkError(error)) {
    return 'לא ניתן להתחבר לשרת כרגע. בדקו את החיבור לאינטרנט ונסו שוב.';
  }

  return 'ההתחברות נכשלה. נסו שוב.';
}

function Login({ onSuccess, onSwitchToRegister }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const clearMessages = () => {
    setErrorMessage('');
    setSuccessMessage('');
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    clearMessages();

    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      setErrorMessage('הקלידו כתובת אימייל.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMessage('כתובת האימייל אינה תקינה.');
      return;
    }

    if (!password) {
      setErrorMessage('הקלידו סיסמה.');
      return;
    }

    setIsSubmitting(true);
    let result: Awaited<ReturnType<typeof signIn>>;
    try {
      result = await signIn({ email: trimmedEmail, password });
    } catch (error: unknown) {
      setErrorMessage(getLoginErrorMessage(error));
      return;
    } finally {
      setIsSubmitting(false);
    }

    const { data, error } = result;
    if (error) {
      setErrorMessage(getLoginErrorMessage(error));
      return;
    }

    if (data.session) {
      setSuccessMessage('ההתחברות בוצעה בהצלחה!');
      setPassword('');
      onSuccess?.(data.session);
      return;
    }

    setErrorMessage('ההתחברות נכשלה. נסו שוב.');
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
              onChange={(event) => {
                clearMessages();
                setEmail(event.target.value);
              }}
              required
              disabled={isSubmitting}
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
              onChange={(event) => {
                clearMessages();
                setPassword(event.target.value);
              }}
              required
              disabled={isSubmitting}
            />
          </div>

          <div className="login-message-area">
            {errorMessage && (
              <p className="login-message login-message-error" role="alert">
                {errorMessage}
              </p>
            )}
            {successMessage && (
              <p className="login-message login-message-success" role="status">
                {successMessage}
              </p>
            )}
          </div>

          <button className="login-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'מתחברים...' : 'התחברות'}
          </button>
        </form>

        <p className="login-register-prompt">
          עדיין אין לכם חשבון?{' '}
          <button
            className="login-register-link"
            type="button"
            onClick={onSwitchToRegister}
            disabled={!onSwitchToRegister || isSubmitting}
          >
            להרשמה
          </button>
        </p>
      </section>
    </div>
  );
}

export default Login;
