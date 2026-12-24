import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Session } from '@supabase/supabase-js';
import { signIn } from '../services/authService';
import { AuthLayout, Button, Card, Input } from './ui';
import AuthHeader from './auth/AuthHeader';
import './auth/AuthForm.css';

interface LoginProps {
  onSuccess?: (session: Session) => void;
  onSwitchToRegister?: () => void;
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="m5 8 7 5 7-5" />
    </svg>
  )
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="5" y="10" width="14" height="11" rx="3" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </svg>
  )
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
    <AuthLayout>
      <div className="auth-form-area">
        <Card
          as="section"
          variant="auth"
          padding="lg"
          aria-labelledby="login-title"
          header={<AuthHeader mode="login" />}
        >
          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <Input
              id="login-email"
              name="email"
              type="email"
              label="אימייל"
              autoComplete="email"
              placeholder="name@example.com"
              startIcon={<MailIcon />}
              value={email}
              onChange={(event) => {
                clearMessages();
                setEmail(event.target.value);
              }}
              required
              disabled={isSubmitting}
              fullWidth
            />

            <Input
              id="login-password"
              name="password"
              type="password"
              label="סיסמה"
              autoComplete="current-password"
              placeholder="הקלידו סיסמה"
              startIcon={<LockIcon />}
              value={password}
              onChange={(event) => {
                clearMessages();
                setPassword(event.target.value);
              }}
              required
              disabled={isSubmitting}
              fullWidth
            />

            <div className="auth-message-area" aria-live="polite">
              {errorMessage && (
                <p className="auth-message auth-message-error" role="alert">
                  {errorMessage}
                </p>
              )}
              {successMessage && (
                <p className="auth-message auth-message-success" role="status">
                  {successMessage}
                </p>
              )}
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              loading={isSubmitting}
            >
              התחברות
            </Button>
          </form>

          <p className="auth-switch-prompt">
            עדיין אין לכם חשבון?{' '}
            <Button
              variant="link"
              type="button"
              onClick={onSwitchToRegister}
              disabled={!onSwitchToRegister || isSubmitting}
            >
              להרשמה
            </Button>
          </p>
        </Card>
      </div>
    </AuthLayout>
  );
}

export default Login;
