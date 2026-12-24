import { BrandLogo } from '../ui';
import styles from './AuthHeader.module.css';

export type AuthMode = 'register' | 'login';

interface AuthHeaderProps {
  mode: AuthMode;
}

const authContent = {
  register: {
    title: 'האתגר שלך מתחיל כאן',
    description: 'ביחד קל יותר להגיע רחוק',
  },

  login: {
    title: 'כיף שחזרת!',
    description: 'האתגר הבא שלך מחכה לך',
  },
} as const;

export default function AuthHeader({
  mode,
}: AuthHeaderProps) {
  const { title, description } = authContent[mode];

  return (
    <div className={styles.header}>

      <BrandLogo
        variant="full"
        size="large"
        className={styles.logo}
      />

      <div className={styles.headingRow}>

        <h1
          id={`${mode}-title`}
          className={styles.title}
        >
          {title}
        </h1>

        <span
          className={styles.separator}
          aria-hidden="true"
        />

        <p className={styles.description}>
          {description}
        </p>

      </div>

    </div>
  );
}