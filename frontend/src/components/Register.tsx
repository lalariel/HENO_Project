import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Session } from '@supabase/supabase-js';
import { signUp } from '../services/authService';
import './Register.css';

interface RegisterProps {
  onSuccess?: (session: Session) => void;
  onSwitchToLogin?: () => void;
}

function getAuthErrorMessage(error: unknown): string {
  const details =
    typeof error === 'object' && error !== null
      ? (error as { code?: unknown; status?: unknown; message?: unknown })
      : {};
  const code = typeof details.code === 'string' ? details.code.toLowerCase() : '';
  const status = typeof details.status === 'number' ? details.status : undefined;
  const message = typeof details.message === 'string' ? details.message.toLowerCase() : '';

  if (
    code === 'user_already_exists' ||
    code === 'email_exists' ||
    message.includes('already registered') ||
    message.includes('already exists')
  ) {
    return 'כבר קיים חשבון עם כתובת האימייל הזו.';
  }

  if (
    code === 'weak_password' ||
    (message.includes('password') &&
      (message.includes('short') || message.includes('at least') || message.includes('weak')))
  ) {
    return 'הסיסמה חלשה מדי. בחרו סיסמה בת 6 תווים לפחות.';
  }

  if (
    code === 'validation_failed' ||
    code === 'email_address_invalid' ||
    message.includes('invalid email') ||
    message.includes('unable to validate email') ||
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

  return 'ההרשמה נכשלה. נסו שוב.';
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

function Register({ onSuccess, onSwitchToLogin }: RegisterProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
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

    const trimmedFullName = fullName.trim();
    const trimmedEmail = email.trim();

    if (!trimmedFullName) {
      setErrorMessage('הקלידו שם מלא.');
      return;
    }

    if (trimmedFullName.length < 2) {
      setErrorMessage('השם המלא חייב להכיל לפחות 2 תווים.');
      return;
    }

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

    if (password.length < 6) {
      setErrorMessage('הסיסמה חייבת להכיל לפחות 6 תווים.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('הסיסמאות אינן תואמות.');
      return;
    }

    setIsSubmitting(true);
    let result: Awaited<ReturnType<typeof signUp>>;
    try {
      result = await signUp({
        fullName: trimmedFullName,
        email: trimmedEmail,
        password,
      });
    } catch (error: unknown) {
      setErrorMessage(getAuthErrorMessage(error));
      return;
    } finally {
      setIsSubmitting(false);
    }

    const { data, error } = result;
    if (error) {
      setErrorMessage(getAuthErrorMessage(error));
      return;
    }

    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      setErrorMessage('כבר קיים חשבון עם כתובת האימייל הזו.');
      return;
    }

    if (data.session) {
      setSuccessMessage('ההרשמה בוצעה בהצלחה!');
      setPassword('');
      setConfirmPassword('');
      onSuccess?.(data.session);
      return;
    }

    if (data.user) {
      setSuccessMessage(
        'ההרשמה בוצעה בהצלחה! נשלח אימייל לאימות החשבון — בדקו את תיבת הדואר לפני ההתחברות.',
      );
      setPassword('');
      setConfirmPassword('');
      return;
    }

    setErrorMessage('ההרשמה נכשלה. נסו שוב.');
  };

  return (
    <div className="register-page" dir="rtl">
      <section className="register-card" aria-labelledby="register-title">
        <h1 className="register-title" id="register-title">
          יצירת חשבון
        </h1>
        <p className="register-description">מלאו את הפרטים כדי להירשם</p>

        <form className="register-form" onSubmit={handleSubmit} noValidate>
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
              placeholder="הקלידו שם מלא"
              value={fullName}
              onChange={(event) => {
                clearMessages();
                setFullName(event.target.value);
              }}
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

          <div className="register-field">
            <label className="register-label" htmlFor="register-password">
              סיסמה
            </label>
            <input
              className="register-input"
              id="register-password"
              name="password"
              type="password"
              dir="ltr"
              autoComplete="new-password"
              placeholder="בחרו סיסמה"
              value={password}
              onChange={(event) => {
                clearMessages();
                setPassword(event.target.value);
              }}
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
              dir="ltr"
              autoComplete="new-password"
              placeholder="הקלידו את הסיסמה שוב"
              value={confirmPassword}
              onChange={(event) => {
                clearMessages();
                setConfirmPassword(event.target.value);
              }}
              required
              disabled={isSubmitting}
            />
          </div>

          <div className="register-message-area">
            {errorMessage && (
              <p className="register-message register-message-error" role="alert">
                {errorMessage}
              </p>
            )}
            {successMessage && (
              <p className="register-message register-message-success" role="status">
                {successMessage}
              </p>
            )}
          </div>

          <button className="register-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'נרשמים...' : 'הרשמה'}
          </button>
        </form>

        <p className="register-login-prompt">
          כבר יש לכם חשבון?{' '}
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
