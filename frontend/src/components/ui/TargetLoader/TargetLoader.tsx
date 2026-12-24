import {
  forwardRef,
  type ImgHTMLAttributes,
} from 'react'
import loader from '../../../assets/brand/target-loader.svg'
import hit from '../../../assets/brand/target-hit.svg'
import targetIcon from '../../../assets/brand/challenge-target-icon.png'
import styles from './TargetLoader.module.css'

export type TargetLoaderState =
  | 'idle'
  | 'loading'
  | 'success'
  | 'error'

export interface TargetLoaderProps
  extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'> {
  state?: TargetLoaderState
  replayKey?: number
}

export const TargetLoader = forwardRef<
  HTMLImageElement,
  TargetLoaderProps
>(
  (
    {
      state = 'idle',
      replayKey = 0,
      className,
      ...imageProps
    },
    ref,
  ) => {
    const isAnimated = state === 'loading' || state === 'success'
    const source =
      state === 'success'
        ? hit
        : state === 'loading'
          ? loader
          : targetIcon
    const classes = [
      styles.loader,
      isAnimated ? styles.animated : styles.static,
      state === 'error' ? styles.error : '',
      className ?? '',
    ]
      .filter(Boolean)
      .join(' ')

    return (
      <img
        {...imageProps}
        key={`${state}-${replayKey}`}
        ref={ref}
        src={source}
        alt={
          state === 'loading'
            ? 'טוען'
            : state === 'success'
              ? 'הפעולה הושלמה בהצלחה'
              : state === 'error'
                ? 'אירעה שגיאה'
                : 'סמל מטרה'
        }
        aria-busy={state === 'loading' || undefined}
        className={classes}
        draggable={false}
      />
    )
  },
)

TargetLoader.displayName = 'TargetLoader'
