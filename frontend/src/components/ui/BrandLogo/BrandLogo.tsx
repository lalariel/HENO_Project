import {
  forwardRef,
  type ImgHTMLAttributes,
} from 'react'
import fullLogo from '../../../assets/brand/challenge-together-logo.png'
import iconLogo from '../../../assets/brand/challenge-target-icon.png'
import styles from './BrandLogo.module.css'

export type BrandLogoVariant = 'full' | 'icon'
export type BrandLogoSize = 'small' | 'medium' | 'large'

export interface BrandLogoProps
  extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'> {
  variant?: BrandLogoVariant
  size?: BrandLogoSize
  alt?: string
}

const sizeClassNames: Record<BrandLogoSize, string> = {
  small: styles.small,
  medium: styles.medium,
  large: styles.large,
}

export const BrandLogo = forwardRef<HTMLImageElement, BrandLogoProps>(
  (
    {
      variant = 'full',
      size = 'medium',
      alt,
      className,
      ...imageProps
    },
    ref,
  ) => {
    const source = variant === 'full' ? fullLogo : iconLogo
    const classes = [
      styles.logo,
      sizeClassNames[size],
      variant === 'icon' ? styles.icon : '',
      className ?? '',
    ]
      .filter(Boolean)
      .join(' ')

    return (
      <img
        {...imageProps}
        ref={ref}
        src={source}
        alt={
          alt ??
          (variant === 'full'
            ? 'CHALLENGE TOGETHER'
            : 'סמל מטרה של CHALLENGE TOGETHER')
        }
        className={classes}
        draggable={false}
      />
    )
  },
)

BrandLogo.displayName = 'BrandLogo'
