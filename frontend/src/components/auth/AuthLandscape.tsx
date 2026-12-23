import styles from './AuthLandscape.module.css'

function AuthLandscape() {
  return (
    <div className={styles.landscape} aria-hidden="true">
      <svg
        className={styles.art}
        viewBox="0 0 760 900"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="auth-sky" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--color-decorative-lavender)" />
            <stop offset="0.55" stopColor="var(--color-background)" />
            <stop offset="1" stopColor="var(--color-decorative-peach)" />
          </linearGradient>
          <linearGradient id="auth-hill" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--color-secondary)" />
            <stop offset="1" stopColor="var(--color-primary)" />
          </linearGradient>
          <filter id="auth-shadow" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="12" stdDeviation="14" floodColor="var(--color-text-primary)" floodOpacity=".16" />
          </filter>
        </defs>

        <rect width="760" height="900" fill="url(#auth-sky)" />
        <circle cx="624" cy="116" r="58" fill="var(--color-decorative-sunshine)" opacity=".86" />

        <g fill="var(--color-decorative-cloud)" opacity=".88">
          <ellipse cx="170" cy="176" rx="92" ry="38" />
          <ellipse cx="245" cy="165" rx="72" ry="50" />
          <ellipse cx="292" cy="184" rx="86" ry="32" />
          <ellipse cx="548" cy="242" rx="96" ry="38" />
          <ellipse cx="620" cy="228" rx="72" ry="48" />
        </g>

        <path d="M0 628 172 482l132 88 132-184 324 278v236H0Z" fill="var(--color-decorative-lavender)" opacity=".92" />
        <path d="M0 704 196 544l122 102 158-236 284 232v258H0Z" fill="url(#auth-hill)" />
        <path d="M0 770 222 626l124 92 146-198 268 220v160H0Z" fill="var(--color-decorative-indigo)" opacity=".72" />

        <path d="M106 900c84-112 132-200 230-264 64-42 126-58 162-104" fill="none" stroke="var(--color-decorative-peach)" strokeWidth="24" strokeLinecap="round" />
        <path d="M106 900c84-112 132-200 230-264 64-42 126-58 162-104" fill="none" stroke="var(--color-decorative-cloud)" strokeWidth="8" strokeLinecap="round" strokeDasharray="5 18" />

        <g transform="translate(478 454)" filter="url(#auth-shadow)">
          <ellipse cx="0" cy="38" rx="88" ry="28" fill="var(--color-text-primary)" opacity=".16" />
          <circle cx="0" cy="0" r="78" fill="var(--color-decorative-orange)" />
          <circle cx="0" cy="0" r="54" fill="var(--color-decorative-cloud)" />
          <circle cx="0" cy="0" r="31" fill="var(--color-decorative-orange)" />
          <circle cx="0" cy="0" r="12" fill="var(--color-decorative-cloud)" />
        </g>

        <g transform="translate(542 396) rotate(-20)" filter="url(#auth-shadow)">
          <path d="M0 0 92 20 54 38 22 66 16 40Z" fill="var(--color-decorative-indigo)" />
          <path d="M22 66 31 39 92 20Z" fill="var(--color-secondary)" />
          <path d="M16 40 92 20 0 0Z" fill="var(--color-decorative-lavender)" />
        </g>

        <g fill="var(--color-decorative-sunshine)">
          <circle cx="116" cy="354" r="7" />
          <circle cx="674" cy="348" r="9" />
          <path d="m76 278 8 16 17 3-12 12 3 17-16-8-16 8 3-17-12-12 17-3Z" />
          <path d="m658 154 6 12 13 2-9 9 2 13-12-6-12 6 2-13-9-9 13-2Z" />
        </g>
      </svg>
      <div className={styles.caption}>
        <strong>מטרה אחת. מסע אחד.</strong>
        <span>הגיעו רחוק ביחד.</span>
      </div>
    </div>
  )
}

export default AuthLandscape
