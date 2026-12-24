import type { AuthChangeEvent, Session, User } from '@supabase/supabase-js';
import { supabase } from './supabaseClient';

export type SignUpCredentials = {
  fullName: string;
  email: string;
  password: string;
};

export type SignInCredentials = {
  email: string;
  password: string;
};

export function signUp({
  fullName,
  email,
  password,
}: SignUpCredentials): ReturnType<typeof supabase.auth.signUp> {
  return supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: new URL('/?screen=discover', window.location.origin).href,
      data: {
        full_name: fullName,
      },
    },
  });
}

export function signIn({
  email,
  password,
}: SignInCredentials): ReturnType<typeof supabase.auth.signInWithPassword> {
  return supabase.auth.signInWithPassword({ email, password });
}

export function signOut(): ReturnType<typeof supabase.auth.signOut> {
  return supabase.auth.signOut();
}

export async function getSession(): Promise<Session | null> {
  const { data, error } = await supabase.auth.getSession();

  if (error) {
    throw error;
  }

  return data.session;
}

export async function getCurrentUser(): Promise<User | null> {
  const session = await getSession();

  if (!session) {
    return null;
  }

  const { data, error } = await supabase.auth.getUser();

  if (error) {
    if (error.name === 'AuthSessionMissingError') {
      return null;
    }

    throw error;
  }

  return data.user;
}

export async function getAccessToken(): Promise<string | null> {
  const session = await getSession();
  return session?.access_token ?? null;
}

export function onAuthStateChange(
  callback: (event: AuthChangeEvent, session: Session | null) => void,
): () => void {
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange(callback);

  return () => subscription.unsubscribe();
}
