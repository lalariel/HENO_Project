import {
  useEffect,
  useState,
} from 'react';

import type { Session } from '@supabase/supabase-js';

import {
  getSession,
  onAuthStateChange,
  signOut as signOutUser,
} from './services/authService';

import {
  AuthContext,
} from './components/auth/AuthContext';

import AuthPage from './components/auth/AuthPage';

import {
  AppLayout,
} from './components/layout/AppLayout';

import type {
  AppScreen,
} from './components/layout/Sidebar';

import {
  AppBackground,
  Button,
  Card,
} from './components/ui';

import CreateChallenge from './components/CreateChallenge';
import GetChallenges from './components/GetChallenges';

import './App.css';

/* =========================================
   Screen navigation
   ========================================= */

function getInitialScreen(): AppScreen {
  const screen = new URLSearchParams(
    window.location.search
  ).get('screen');

  switch (screen) {
    case 'login':
    case 'register':
    case 'discover':
    case 'my-challenges':
    case 'create-challenge':
    case 'edit-challenge':
      return screen;

    case 'challenge':
      return 'create-challenge';

    case 'get-challenges':
      return 'my-challenges';

    default:
      return 'discover';
  }
}

function updateScreenUrl(
  screen: AppScreen,
  replace = false,
) {
  const url = new URL(window.location.href);

  url.searchParams.set('screen', screen);

  if (replace) {
    window.history.replaceState(
      {},
      '',
      url.toString()
    );
  } else {
    window.history.pushState(
      {},
      '',
      url.toString()
    );
  }
}

/* =========================================
   Application
   ========================================= */

function App() {

  const [session, setSession] =
    useState<Session | null>(null);

  const [isAuthLoading, setIsAuthLoading] =
    useState(true);

  const [isSigningOut, setIsSigningOut] =
    useState(false);

  const [authError, setAuthError] =
    useState('');

  const [activeScreen, setActiveScreen] =
    useState<AppScreen>(getInitialScreen);

  /* =========================================
     Authentication initialization
     ========================================= */

  useEffect(() => {
    let mounted = true;
    let sessionChanged = false;

    const unsubscribe = onAuthStateChange(
      (event, nextSession) => {
        if (!mounted) {
          return;
        }

        sessionChanged = true;

        setSession(nextSession);
        setIsAuthLoading(false);

        if (nextSession) {
          setAuthError('');
        }

        if (event === 'SIGNED_OUT') {
          setActiveScreen('login');
          updateScreenUrl('login', true);
        }
      }
    );

    getSession()
      .then((currentSession) => {
        if (mounted && !sessionChanged) {
          setSession(currentSession);
        }
      })
      .catch(() => {
        if (mounted && !sessionChanged) {
          setAuthError(
            'לא ניתן לבדוק את מצב ההתחברות כרגע. נסו לרענן את הדף.'
          );
        }
      })
      .finally(() => {
        if (mounted) {
          setIsAuthLoading(false);
        }
      });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  /* =========================================
     Browser history
     ========================================= */

  useEffect(() => {
    function handlePopState() {
      setActiveScreen(getInitialScreen());
    }

    window.addEventListener(
      'popstate',
      handlePopState
    );

    return () => {
      window.removeEventListener(
        'popstate',
        handlePopState
      );
    };
  }, []);

  /* =========================================
     Effective screen
     ========================================= */

  const isAuthScreen =
    activeScreen === 'login' ||
    activeScreen === 'register';

  const currentScreen: AppScreen = session
    ? isAuthScreen
      ? 'discover'
      : activeScreen
    : activeScreen === 'register'
      ? 'register'
      : 'login';

  useEffect(() => {
    if (isAuthLoading || authError) {
      return;
    }

    const requestedScreen = new URLSearchParams(
      window.location.search
    ).get('screen');

    if (requestedScreen !== currentScreen) {
      updateScreenUrl(currentScreen, true);
    }
  }, [currentScreen, isAuthLoading, authError]);

  /* =========================================
     Navigation
     ========================================= */

  function navigateTo(screen: AppScreen) {
    if (screen === currentScreen) {
      return;
    }

    updateScreenUrl(screen);

    setActiveScreen(screen);

    window.scrollTo({
      top: 0,
      behavior: 'instant',
    });
  }

  /* =========================================
     Authentication success
     ========================================= */

  function handleAuthSuccess(
    nextSession: Session
  ) {
    setSession(nextSession);
    setAuthError('');
    setActiveScreen('discover');

    updateScreenUrl('discover', true);

    window.scrollTo({
      top: 0,
      behavior: 'instant',
    });
  }

  /* =========================================
     Sign out
     ========================================= */

  async function handleSignOut() {
    if (isSigningOut) {
      return;
    }

    setIsSigningOut(true);
    setAuthError('');

    try {
      const { error } = await signOutUser();

      if (error) {
        setAuthError(
          'ההתנתקות נכשלה. נסו שוב.'
        );

        return;
      }

      setSession(null);
      setActiveScreen('login');

      updateScreenUrl('login', true);
    } catch {
      setAuthError(
        'ההתנתקות נכשלה. נסו שוב.'
      );
    } finally {
      setIsSigningOut(false);
    }
  }

  /* =========================================
     Initial loading
     ========================================= */

  if (isAuthLoading) {
    return (
      <AppBackground variant="auth">

        <main
          className="workspace-page"
          dir="rtl"
        >

          <Card
            variant="glass"
            padding="lg"
            className="workspace-placeholder"
          >

            <p role="status">
              טוענים את האזור האישי שלך...
            </p>

          </Card>

        </main>

      </AppBackground>
    );
  }

  /* =========================================
     Authentication initialization error
     ========================================= */

  if (!session && authError) {
    return (
      <AppBackground variant="auth">

        <main
          className="workspace-page"
          dir="rtl"
        >

          <Card
            variant="glass"
            padding="lg"
            className="workspace-placeholder"
          >

            <h1>משהו השתבש</h1>

            <p role="alert">
              {authError}
            </p>

            <Button
              type="button"
              variant="primary"
              onClick={() => window.location.reload()}
            >
              ניסיון נוסף
            </Button>

          </Card>

        </main>

      </AppBackground>
    );
  }

  /* =========================================
     Public authentication screens
     ========================================= */

  if (!session) {
    return (
      <AuthPage
        mode={
          currentScreen === 'register'
            ? 'register'
            : 'login'
        }
        onModeChange={navigateTo}
        onSuccess={handleAuthSuccess}
      />
    );
  }

  /* =========================================
     Authenticated workspace
     ========================================= */

  function renderScreen() {
    switch (currentScreen) {

      case 'my-challenges':
        return (
          <div className="workspace-container">
            <GetChallenges />
          </div>
        );

      case 'create-challenge':
        return (
          <div className="workspace-container">
            <CreateChallenge />
          </div>
        );

      case 'edit-challenge':
        return (
          <Card
            variant="glass"
            padding="lg"
            className="workspace-placeholder"
          >

            <h1>עריכת אתגר</h1>

            <p>
              אפשרות העריכה תתווסף בהמשך.
            </p>

          </Card>
        );

      case 'discover':
      default:
        return (
          <Card
            variant="glass"
            padding="lg"
            className="workspace-placeholder"
          >

            <h1>גילוי אתגרים</h1>

            <p>
              כאן תוכלו לגלות אתגרים חדשים
              ולהצטרף למסע הבא שלכם.
            </p>

          </Card>
        );
    }
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session.user,
        isSigningOut,
        signOut: handleSignOut,
      }}
    >

      <AppLayout
        key={session.user.id}
        activeScreen={currentScreen}
        onNavigate={navigateTo}
      >

        <AppBackground variant="workspace">

          <main
            className="workspace-page"
            dir="rtl"
          >

            {authError && (
              <div
                className="workspace-auth-error"
                role="alert"
              >
                {authError}
              </div>
            )}

            {renderScreen()}

          </main>

        </AppBackground>

      </AppLayout>

    </AuthContext.Provider>
  );
}

export default App;