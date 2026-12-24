import {
  forwardRef, useState,
  type ImgHTMLAttributes,
} from 'react'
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

const artwork = `<g class="scene">
<ellipse cx="84" cy="70" rx="50" ry="51" fill="#ba471b"/>
<ellipse cx="82" cy="68" rx="50" ry="51" fill="#e86322"/>
<g class="face">
<circle cx="80" cy="66" r="51" fill="#ff821f"/>
<polygon points="80,66 131.00,66.00 127.12,85.52" fill="#8d310e" opacity="0.12"/>
<polygon points="80,66 127.12,85.52 116.06,102.06" fill="#8d310e" opacity="0.035"/>
<polygon points="80,66 116.06,102.06 99.52,113.12" fill="#8d310e" opacity="0.18"/>
<polygon points="80,66 99.52,113.12 80.00,117.00" fill="#8d310e" opacity="0.075"/>
<polygon points="80,66 80.00,117.00 60.48,113.12" fill="#8d310e" opacity="0.12"/>
<polygon points="80,66 60.48,113.12 43.94,102.06" fill="#8d310e" opacity="0.035"/>
<polygon points="80,66 43.94,102.06 32.88,85.52" fill="#fff" opacity="0.18"/>
<polygon points="80,66 32.88,85.52 29.00,66.00" fill="#fff" opacity="0.075"/>
<polygon points="80,66 29.00,66.00 32.88,46.48" fill="#fff" opacity="0.12"/>
<polygon points="80,66 32.88,46.48 43.94,29.94" fill="#fff" opacity="0.035"/>
<polygon points="80,66 43.94,29.94 60.48,18.88" fill="#fff" opacity="0.18"/>
<polygon points="80,66 60.48,18.88 80.00,15.00" fill="#fff" opacity="0.075"/>
<polygon points="80,66 80.00,15.00 99.52,18.88" fill="#fff" opacity="0.12"/>
<polygon points="80,66 99.52,18.88 116.06,29.94" fill="#fff" opacity="0.035"/>
<polygon points="80,66 116.06,29.94 127.12,46.48" fill="#8d310e" opacity="0.18"/>
<polygon points="80,66 127.12,46.48 131.00,66.00" fill="#8d310e" opacity="0.075"/>
<circle cx="80" cy="66" r="40" fill="#fffcf4"/>
<polygon points="80,66 120.00,66.00 116.96,81.31" fill="#8d310e" opacity="0.12"/>
<polygon points="80,66 116.96,81.31 108.28,94.28" fill="#8d310e" opacity="0.035"/>
<polygon points="80,66 108.28,94.28 95.31,102.96" fill="#8d310e" opacity="0.18"/>
<polygon points="80,66 95.31,102.96 80.00,106.00" fill="#8d310e" opacity="0.075"/>
<polygon points="80,66 80.00,106.00 64.69,102.96" fill="#8d310e" opacity="0.12"/>
<polygon points="80,66 64.69,102.96 51.72,94.28" fill="#8d310e" opacity="0.035"/>
<polygon points="80,66 51.72,94.28 43.04,81.31" fill="#fff" opacity="0.18"/>
<polygon points="80,66 43.04,81.31 40.00,66.00" fill="#fff" opacity="0.075"/>
<polygon points="80,66 40.00,66.00 43.04,50.69" fill="#fff" opacity="0.12"/>
<polygon points="80,66 43.04,50.69 51.72,37.72" fill="#fff" opacity="0.035"/>
<polygon points="80,66 51.72,37.72 64.69,29.04" fill="#fff" opacity="0.18"/>
<polygon points="80,66 64.69,29.04 80.00,26.00" fill="#fff" opacity="0.075"/>
<polygon points="80,66 80.00,26.00 95.31,29.04" fill="#fff" opacity="0.12"/>
<polygon points="80,66 95.31,29.04 108.28,37.72" fill="#fff" opacity="0.035"/>
<polygon points="80,66 108.28,37.72 116.96,50.69" fill="#8d310e" opacity="0.18"/>
<polygon points="80,66 116.96,50.69 120.00,66.00" fill="#8d310e" opacity="0.075"/>
<circle cx="80" cy="66" r="30" fill="#fb731b"/>
<polygon points="80,66 110.00,66.00 107.72,77.48" fill="#8d310e" opacity="0.12"/>
<polygon points="80,66 107.72,77.48 101.21,87.21" fill="#8d310e" opacity="0.035"/>
<polygon points="80,66 101.21,87.21 91.48,93.72" fill="#8d310e" opacity="0.18"/>
<polygon points="80,66 91.48,93.72 80.00,96.00" fill="#8d310e" opacity="0.075"/>
<polygon points="80,66 80.00,96.00 68.52,93.72" fill="#8d310e" opacity="0.12"/>
<polygon points="80,66 68.52,93.72 58.79,87.21" fill="#8d310e" opacity="0.035"/>
<polygon points="80,66 58.79,87.21 52.28,77.48" fill="#fff" opacity="0.18"/>
<polygon points="80,66 52.28,77.48 50.00,66.00" fill="#fff" opacity="0.075"/>
<polygon points="80,66 50.00,66.00 52.28,54.52" fill="#fff" opacity="0.12"/>
<polygon points="80,66 52.28,54.52 58.79,44.79" fill="#fff" opacity="0.035"/>
<polygon points="80,66 58.79,44.79 68.52,38.28" fill="#fff" opacity="0.18"/>
<polygon points="80,66 68.52,38.28 80.00,36.00" fill="#fff" opacity="0.075"/>
<polygon points="80,66 80.00,36.00 91.48,38.28" fill="#fff" opacity="0.12"/>
<polygon points="80,66 91.48,38.28 101.21,44.79" fill="#fff" opacity="0.035"/>
<polygon points="80,66 101.21,44.79 107.72,54.52" fill="#8d310e" opacity="0.18"/>
<polygon points="80,66 107.72,54.52 110.00,66.00" fill="#8d310e" opacity="0.075"/>
<circle cx="80" cy="66" r="20" fill="#fffaf2"/>
<polygon points="80,66 100.00,66.00 98.48,73.65" fill="#8d310e" opacity="0.12"/>
<polygon points="80,66 98.48,73.65 94.14,80.14" fill="#8d310e" opacity="0.035"/>
<polygon points="80,66 94.14,80.14 87.65,84.48" fill="#8d310e" opacity="0.18"/>
<polygon points="80,66 87.65,84.48 80.00,86.00" fill="#8d310e" opacity="0.075"/>
<polygon points="80,66 80.00,86.00 72.35,84.48" fill="#8d310e" opacity="0.12"/>
<polygon points="80,66 72.35,84.48 65.86,80.14" fill="#8d310e" opacity="0.035"/>
<polygon points="80,66 65.86,80.14 61.52,73.65" fill="#fff" opacity="0.18"/>
<polygon points="80,66 61.52,73.65 60.00,66.00" fill="#fff" opacity="0.075"/>
<polygon points="80,66 60.00,66.00 61.52,58.35" fill="#fff" opacity="0.12"/>
<polygon points="80,66 61.52,58.35 65.86,51.86" fill="#fff" opacity="0.035"/>
<polygon points="80,66 65.86,51.86 72.35,47.52" fill="#fff" opacity="0.18"/>
<polygon points="80,66 72.35,47.52 80.00,46.00" fill="#fff" opacity="0.075"/>
<polygon points="80,66 80.00,46.00 87.65,47.52" fill="#fff" opacity="0.12"/>
<polygon points="80,66 87.65,47.52 94.14,51.86" fill="#fff" opacity="0.035"/>
<polygon points="80,66 94.14,51.86 98.48,58.35" fill="#8d310e" opacity="0.18"/>
<polygon points="80,66 98.48,58.35 100.00,66.00" fill="#8d310e" opacity="0.075"/>
<circle cx="80" cy="66" r="11" fill="#ff8425"/>
<polygon points="80,66 91.00,66.00 90.16,70.21" fill="#8d310e" opacity="0.12"/>
<polygon points="80,66 90.16,70.21 87.78,73.78" fill="#8d310e" opacity="0.035"/>
<polygon points="80,66 87.78,73.78 84.21,76.16" fill="#8d310e" opacity="0.18"/>
<polygon points="80,66 84.21,76.16 80.00,77.00" fill="#8d310e" opacity="0.075"/>
<polygon points="80,66 80.00,77.00 75.79,76.16" fill="#8d310e" opacity="0.12"/>
<polygon points="80,66 75.79,76.16 72.22,73.78" fill="#8d310e" opacity="0.035"/>
<polygon points="80,66 72.22,73.78 69.84,70.21" fill="#fff" opacity="0.18"/>
<polygon points="80,66 69.84,70.21 69.00,66.00" fill="#fff" opacity="0.075"/>
<polygon points="80,66 69.00,66.00 69.84,61.79" fill="#fff" opacity="0.12"/>
<polygon points="80,66 69.84,61.79 72.22,58.22" fill="#fff" opacity="0.035"/>
<polygon points="80,66 72.22,58.22 75.79,55.84" fill="#fff" opacity="0.18"/>
<polygon points="80,66 75.79,55.84 80.00,55.00" fill="#fff" opacity="0.075"/>
<polygon points="80,66 80.00,55.00 84.21,55.84" fill="#fff" opacity="0.12"/>
<polygon points="80,66 84.21,55.84 87.78,58.22" fill="#fff" opacity="0.035"/>
<polygon points="80,66 87.78,58.22 90.16,61.79" fill="#8d310e" opacity="0.18"/>
<polygon points="80,66 90.16,61.79 91.00,66.00" fill="#8d310e" opacity="0.075"/>
</g><g class="plane">
<path fill="#43229d" d="M5 31 80 66 33 5 27 24Z"/>
<path fill="#a497ff" d="M5 31 27 24 80 66Z"/>
<path fill="#6951ec" d="M5 31 80 66 26 39Z"/>
<path fill="#32218a" d="M26 39 25 51 80 66Z"/>
<path fill="#856bff" d="M33 5 27 24 80 66Z"/>
<path fill="#4833d1" d="M33 5 54 38 80 66Z"/>
<path fill="#bfb3ff" d="M27 24 29 23 80 66Z"/>
</g></g>`
const motion = `<style>
.scene,.plane {transform-origin:80px 66px}
@media (prefers-reduced-motion:no-preference) {
.plane {animation:throwPlane .67s ease-in-out both}
.scene {animation:impact .67s ease-out both}
}
@keyframes throwPlane {
  0%,100% {transform:none}
  37% {transform:translate(-27px,-17px) scale(.94)}
  66% {transform:translate(3px,2px)}
  81% {transform:translate(-2px,-1px)}
}
@keyframes impact {
  0%,60%,100% {transform:none}
  68% {transform:translate(2px,2px) scale(.94)}
  83% {transform:scale(1.025)}
}
</style>`
const wordmark = `<text x="2" y="87" fill="#21193e" font-family="Arial, sans-serif" font-weight="900" font-size="66" textLength="790" lengthAdjust="spacingAndGlyphs">CHALLENGE TOGETHER</text>`

function makeLogo(full: boolean, animated: boolean) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${full ? 966 : 144} 128">
    ${animated ? motion : ''}
    ${full ? wordmark : ''}
    <g transform="translate(${full ? 933 : 124} 10) scale(-.85 .85)">${artwork}</g>
  </svg>`
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
}

const logos = {
  full: { rest: makeLogo(true, false), hit: makeLogo(true, true) },
  icon: { rest: makeLogo(false, false), hit: makeLogo(false, true) },
}

export const BrandLogo = forwardRef<HTMLImageElement, BrandLogoProps>(
  (
    {
      variant = 'full',
      size = 'medium',
      alt,
      className,
      onMouseEnter, onMouseLeave,
      ...imageProps
    },
    ref,
  ) => {
    const [hovered, setHovered] = useState(false)
    const source = logos[variant][hovered ? 'hit' : 'rest']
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
        onMouseEnter={event => {
          setHovered(true)
          onMouseEnter?.(event)
        }}
        onMouseLeave={event => {
          setHovered(false)
          onMouseLeave?.(event)
        }}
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
