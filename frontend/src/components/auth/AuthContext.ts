import {
  createContext,
  useContext,
} from 'react';

import type {
  Session,
  User,
} from '@supabase/supabase-js';

export interface AuthContextValue {
  session: Session;
  user: User;
  isSigningOut: boolean;
  signOut: () => Promise<void>;
}

export const AuthContext =
  createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useAuth must be used inside AuthContext.Provider'
    );
  }

  return context;
}