import authLandscape from '../../assets/illustrations/auth-landscape.webp'
import styles from './AuthLandscape.module.css'

function AuthLandscape() {
  return (
    <div className={styles.landscape} aria-hidden="true">
      <img
        className={styles.image}
        src={authLandscape}
        alt=""
        draggable={false}
      />
    </div>
  )
}

export default AuthLandscape
