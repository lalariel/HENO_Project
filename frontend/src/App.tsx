import { useEffect, useState } from 'react';

import { AppLayout } from './components/layout/AppLayout';

import type {
  AppScreen,
} from './components/layout/Sidebar';

import {
  AppBackground,
  Card,
} from './components/ui';

import AuthPage from './components/auth/AuthPage';

import Register from './components/Register';

import CreateChallenge from './components/CreateChallenge';

import GetChallenges from './components/GetChallenges';

import DevelopmentDashboard from './DevelopmentDashboard';

import './App.css';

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
      return screen;

    case 'challenge':
      return 'create-challenge';

    case 'get-challenges':
      return 'my-challenges';

    default:
      return 'discover';
  }
}

function App() {
  const [activeScreen, setActiveScreen] =
    useState<AppScreen>(getInitialScreen);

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

  function navigateTo(screen: AppScreen) {
    const url = new URL(window.location.href);

    url.searchParams.set('screen', screen);

    window.history.pushState(
      {},
      '',
      url.toString()
    );

    setActiveScreen(screen);

    window.scrollTo({
      top: 0,
      behavior: 'instant',
    });
  }

  const requestedScreen =
    new URLSearchParams(
      window.location.search
    ).get('screen');

  if (
    import.meta.env.DEV &&
    requestedScreen === 'all'
  ) {
    return <DevelopmentDashboard />;
  }

  function renderScreen() {
    switch (activeScreen) {

      case 'login':
      case 'register':
        return import.meta.env.DEV ? (
          <AuthPage
            key={activeScreen}
            initialMode={activeScreen}
            onSuccess={() => {
              navigateTo('my-challenges');
            }}
          />
        ) : (
          <Register />
        );

      case 'discover':
        return (
          <AppBackground variant="workspace">

            <main
              className="workspace-page"
              dir="rtl"
            >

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

            </main>

          </AppBackground>
        );

      case 'my-challenges':
        return (
          <AppBackground variant="workspace">

            <main
              className="workspace-page"
              dir="rtl"
            >

              <div className="workspace-container">
                <GetChallenges />
              </div>

            </main>

          </AppBackground>
        );

      case 'create-challenge':
        return (
          <AppBackground variant="workspace">

            <main
              className="workspace-page"
              dir="rtl"
            >

              <div className="workspace-container">
                <CreateChallenge />
              </div>

            </main>

          </AppBackground>
        );

      case 'edit-challenge':
        return (
          <AppBackground variant="workspace">

            <main className="workspace-page">

              <Card
                variant="glass"
                padding="lg"
              >
                <h1>עריכת אתגר</h1>
              </Card>

            </main>

          </AppBackground>
        );
    }
  }

  return (
    <AppLayout
      activeScreen={activeScreen}
      onNavigate={navigateTo}
    >
      {renderScreen()}
    </AppLayout>
  );
}

export default App;