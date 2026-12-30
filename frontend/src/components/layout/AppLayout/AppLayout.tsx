import {
  useEffect,
  useState,
  type ReactNode,
} from 'react';

import {
  Sidebar,
  type AppScreen,
} from '../Sidebar';

import {
  MenuIcon,
  CloseIcon,
} from '../Sidebar/SidebarIcons';

import styles from './AppLayout.module.css';

interface AppLayoutProps {
  children: ReactNode;
  activeScreen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
}

const STORAGE_KEY = 'challenge-together-sidebar';

function isMobileScreen() {
  return window.matchMedia(
    '(max-width: 900px)'
  ).matches;
}

export default function AppLayout({
  children,
  activeScreen,
  onNavigate,
}: AppLayoutProps) {

  const [isMobile, setIsMobile] =
    useState(isMobileScreen);

  const [mobileOpen, setMobileOpen] =
    useState(false);

  const [collapsed, setCollapsed] = useState(() => {
    try {
      return (
        sessionStorage.getItem(STORAGE_KEY) ===
        'collapsed'
      );
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const media = window.matchMedia(
      '(max-width: 900px)'
    );

    function handleChange() {
      setIsMobile(media.matches);
      setMobileOpen(false);
    }

    media.addEventListener(
      'change',
      handleChange
    );

    return () => {
      media.removeEventListener(
        'change',
        handleChange
      );
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) {
      return;
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    }

    window.addEventListener(
      'keydown',
      handleEscape
    );

    return () => {
      window.removeEventListener(
        'keydown',
        handleEscape
      );
    };
  }, [mobileOpen]);

  function toggleSidebar() {
    if (isMobile) {
      setMobileOpen(false);
      return;
    }

    const nextValue = !collapsed;

    setCollapsed(nextValue);

    try {
      sessionStorage.setItem(
        STORAGE_KEY,
        nextValue ? 'collapsed' : 'expanded'
      );
    } catch {
      // Storage may be unavailable.
    }
  }

  function handleNavigate(screen: AppScreen) {
    setMobileOpen(false);
    onNavigate(screen);
  }

  const compact = !isMobile && collapsed;

  return (
    <div
      dir="rtl"
      className={[
        styles.layout,
        compact ? styles.collapsed : '',
      ].filter(Boolean).join(' ')}
    >

      {isMobile && (
        <button
          type="button"
          className={styles.mobileToggle}
          aria-label={
            mobileOpen
              ? 'סגירת התפריט'
              : 'פתיחת התפריט'
          }
          aria-expanded={mobileOpen}
          onClick={() => {
            setMobileOpen(!mobileOpen);
          }}
        >
          {mobileOpen
            ? <CloseIcon />
            : <MenuIcon />}
        </button>
      )}

      {isMobile && mobileOpen && (
        <button
          type="button"
          className={styles.overlay}
          aria-label="סגירת התפריט"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {(!isMobile || mobileOpen) && (
        <Sidebar
          activeScreen={activeScreen}
          collapsed={compact}
          onToggle={toggleSidebar}
          onNavigate={handleNavigate}
        />
      )}

      <div className={styles.content} data-app-modal-background>
        {children}
      </div>
      <div className={styles.modalRoot} data-app-modal-root />

    </div>
  );
}