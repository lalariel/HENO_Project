import { useEffect, useId, useRef, useState } from "react";

import type { User } from "@supabase/supabase-js";

import { getSession, onAuthStateChange } from "../../../services/authService";

import { BrandLogo, Tooltip } from "../../ui";

import {
  UserIcon,
  CompassIcon,
  TargetIcon,
  CreateIcon,
  EditIcon,
  CollapseIcon,
  ChevronDownIcon,
  LoginIcon,
  RegisterIcon,
} from "./SidebarIcons";

import styles from "./Sidebar.module.css";

export type AppScreen =
  | "login"
  | "register"
  | "discover"
  | "my-challenges"
  | "create-challenge"
  | "edit-challenge";

interface SidebarProps {
  activeScreen: AppScreen;
  collapsed: boolean;
  onToggle: () => void;
  onNavigate: (screen: AppScreen) => void;
}

const navigationItems = [
  {
    id: "discover",
    label: "גילוי אתגרים",
    icon: CompassIcon,
  },
  {
    id: "my-challenges",
    label: "האתגרים שלי",
    icon: TargetIcon,
  },
  {
    id: "create-challenge",
    label: "יצירת אתגר",
    icon: CreateIcon,
  },
] as const;

function getDisplayName(user: User | null): string {
  if (!user) {
    return "אורחת";
  }

  const fullName = user.user_metadata?.full_name;

  if (typeof fullName === "string" && fullName.trim()) {
    return fullName.trim();
  }

  return user.email?.split("@")[0] || "משתמשת";
}

export default function Sidebar({
  activeScreen,
  collapsed,
  onToggle,
  onNavigate,
}: SidebarProps) {
  const [user, setUser] = useState<User | null>(null);

  const [isLoadingUser, setIsLoadingUser] = useState(true);

  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const userSectionRef = useRef<HTMLDivElement>(null);

  const userButtonRef = useRef<HTMLButtonElement>(null);

  const userMenuId = useId();

  const showAuthNavigation = import.meta.env.DEV;

  /* =========================================
     Authentication state
     ========================================= */

  useEffect(() => {
    let mounted = true;
    let sessionChanged = false;

    const unsubscribe = onAuthStateChange((_event, session) => {
      if (!mounted) {
        return;
      }

      sessionChanged = true;

      setUser(session?.user ?? null);
      setIsLoadingUser(false);
    });

    getSession()
      .then((session) => {
        if (mounted && !sessionChanged) {
          setUser(session?.user ?? null);
        }
      })
      .catch(() => {
        if (mounted && !sessionChanged) {
          setUser(null);
        }
      })
      .finally(() => {
        if (mounted) {
          setIsLoadingUser(false);
        }
      });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  /* =========================================
     Close user dropdown
     ========================================= */

  useEffect(() => {
    if (!userMenuOpen) {
      return;
    }

    function handleOutsideClick(event: PointerEvent) {
      const target = event.target;

      if (target instanceof Node && !userSectionRef.current?.contains(target)) {
        setUserMenuOpen(false);
      }
    }

    function handleFocusChange(event: FocusEvent) {
      const target = event.target;

      if (target instanceof Node && !userSectionRef.current?.contains(target)) {
        setUserMenuOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();

        setUserMenuOpen(false);
        userButtonRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handleOutsideClick);

    document.addEventListener("focusin", handleFocusChange);

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);

      document.removeEventListener("focusin", handleFocusChange);

      document.removeEventListener("keydown", handleEscape);
    };
  }, [userMenuOpen]);

  /* =========================================
     Navigation
     ========================================= */

  function handleNavigate(screen: AppScreen) {
    setUserMenuOpen(false);
    onNavigate(screen);
  }

  function handleToggle() {
    setUserMenuOpen(false);
    onToggle();
  }

  const displayName = isLoadingUser ? "טוען..." : getDisplayName(user);

  const isEditing = activeScreen === "edit-challenge";

  return (
    <aside
      className={[styles.sidebar, collapsed ? styles.collapsed : ""]
        .filter(Boolean)
        .join(" ")}
      dir="rtl"
      aria-label="תפריט ראשי"
    >
      {/* Brand */}
      <div className={styles.brand}>
        <BrandLogo
          variant={collapsed ? "icon" : "full"}
          size="medium"
          className={styles.brandLogo}
        />
      </div>
      {/* User */}
      <div ref={userSectionRef} className={styles.userSection}>
        <Tooltip
          label={displayName}
          disabled={!collapsed || userMenuOpen}
          position="left"
        >
          <button
            ref={userButtonRef}
            type="button"
            className={[styles.userButton, userMenuOpen ? styles.userOpen : ""]
              .filter(Boolean)
              .join(" ")}
            aria-label={
              showAuthNavigation ? `תפריט משתמש, ${displayName}` : displayName
            }
            aria-expanded={showAuthNavigation ? userMenuOpen : undefined}
            aria-controls={userMenuOpen ? userMenuId : undefined}
            disabled={!showAuthNavigation && (Boolean(user) || isLoadingUser)}
            onClick={() => {
              if (showAuthNavigation) {
                setUserMenuOpen((current) => !current);
              } else {
                handleNavigate("login");
              }
            }}
          >
            <span className={styles.avatar}>
              <UserIcon />
            </span>

            <span className={styles.userName}>{displayName}</span>

            {!collapsed && showAuthNavigation && (
              <span className={styles.userChevron} aria-hidden="true">
                <ChevronDownIcon />
              </span>
            )}
          </button>
        </Tooltip>

        {/* Temporary authentication navigation */}

        {showAuthNavigation && userMenuOpen && (
          <div
            id={userMenuId}
            className={styles.userDropdown}
            role="group"
            aria-label="אפשרויות משתמש"
          >
            <button
              type="button"
              className={styles.dropdownItem}
              onClick={() => handleNavigate("login")}
            >
              <LoginIcon />
              <span>התחברות</span>
            </button>

            <button
              type="button"
              className={styles.dropdownItem}
              onClick={() => handleNavigate("register")}
            >
              <RegisterIcon />
              <span>הרשמה</span>
            </button>
          </div>
        )}
      </div>
      {/* Divider */}
      <div className={styles.divider} />
      {/* Navigation */}
      <nav className={styles.navigation} aria-label="ניווט במערכת">
        {navigationItems.map((item) => {
          const showEdit = item.id === "create-challenge" && isEditing;

          const Icon = showEdit ? EditIcon : item.icon;

          const label = showEdit ? "עריכת אתגר" : item.label;

          const isActive = activeScreen === item.id || showEdit;

          return (
            <Tooltip
              key={item.id}
              label={label}
              disabled={!collapsed || userMenuOpen}
              position="left"
            >
              <button
                type="button"
                className={[styles.navItem, isActive ? styles.active : ""]
                  .filter(Boolean)
                  .join(" ")}
                aria-label={label}
                aria-current={isActive ? "page" : undefined}
                onClick={() => handleNavigate(item.id)}
              >
                <span className={styles.navIcon}>
                  <Icon />
                </span>

                <span className={styles.navLabel}>{label}</span>
              </button>
            </Tooltip>
          );
        })}
      </nav>
      {/* Bottom section */}
      <div className={styles.bottomSection}>
        <div className={styles.divider} />

        <Tooltip
          label="הרחבת התפריט"
          disabled={!collapsed || userMenuOpen}
          position="left"
        >
          <button
            type="button"
            className={styles.toggleButton}
            onClick={handleToggle}
            aria-expanded={!collapsed}
            aria-label={collapsed ? "הרחבת התפריט" : "כיווץ התפריט"}
          >
            <span className={styles.toggleIcon}>
              <CollapseIcon />
            </span>

            <span className={styles.toggleLabel}>כיווץ התפריט</span>
          </button>
        </Tooltip>
      </div>
    </aside>
  );
}
