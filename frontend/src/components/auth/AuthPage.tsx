import type { Session } from '@supabase/supabase-js';

import Login from '../Login';
import Register from '../Register';

import type { AuthMode } from './AuthHeader';

interface AuthPageProps {
  mode: AuthMode;
  onModeChange: (mode: AuthMode) => void;
  onSuccess: (session: Session) => void;
}

export default function AuthPage({
  mode,
  onModeChange,
  onSuccess,
}: AuthPageProps) {

  if (mode === 'register') {
    return (
      <Register
        onSuccess={onSuccess}
        onSwitchToLogin={() => {
          onModeChange('login');
        }}
      />
    );
  }

  return (
    <Login
      onSuccess={onSuccess}
      onSwitchToRegister={() => {
        onModeChange('register');
      }}
    />
  );
}