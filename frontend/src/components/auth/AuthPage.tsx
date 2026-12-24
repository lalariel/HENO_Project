import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';

import Register from '../Register';
import Login from '../LoginPreview';

import type { AuthMode } from './AuthHeader';

interface AuthPageProps {
  initialMode?: AuthMode;
  onSuccess?: (session: Session) => void;
}

export default function AuthPage({
  initialMode = 'login',
  onSuccess,
}: AuthPageProps) {

  const [mode, setMode] = useState<AuthMode>(
    initialMode
  );

  useEffect(() => {
    function handleHistoryChange() {
      const screen = new URLSearchParams(
        window.location.search
      ).get('screen');

      if (screen === 'login' || screen === 'register') {
        setMode(screen);
      }
    }

    window.addEventListener(
      'popstate',
      handleHistoryChange
    );

    return () => {
      window.removeEventListener(
        'popstate',
        handleHistoryChange
      );
    };
  }, []);

  function switchMode(nextMode: AuthMode) {
    if (mode === nextMode) {
      return;
    }

    const url = new URL(window.location.href);

    url.searchParams.set('screen', nextMode);

    window.history.pushState(
      {},
      '',
      url.toString()
    );

    setMode(nextMode);
  }

  if (mode === 'register') {
    return (
      <Register
        onSuccess={onSuccess}
        onSwitchToLogin={() => switchMode('login')}
      />
    );
  }

  return (
    <Login
      onSuccess={onSuccess}
      onSwitchToRegister={() => switchMode('register')}
    />
  );
}
