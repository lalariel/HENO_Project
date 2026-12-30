import {
  useId,
  useRef,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import styles from './SegmentedControl.module.css'

export interface SegmentedControlOption {
  value: string
  label: ReactNode
  disabled?: boolean
}

export interface SegmentedControlProps {
  label: ReactNode
  options: SegmentedControlOption[]
  value: string
  onChange: (value: string) => void
  disabled?: boolean
  error?: ReactNode
  id?: string
  compact?: boolean
}

export function SegmentedControl({
  label,
  options,
  value,
  onChange,
  disabled = false,
  error,
  id,
  compact = false,
}: SegmentedControlProps) {
  const generatedId = useId()
  const controlId = id ?? `segmented-${generatedId}`
  const refs = useRef<Array<HTMLButtonElement | null>>([])
  const selectedIndex = options.findIndex((option) => option.value === value)

  const focusOption = (index: number) => {
    const option = options[index]
    if (!option || option.disabled || disabled) {
      return
    }
    refs.current[index]?.focus()
  }

  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (disabled) {
      return
    }

    const isRtl =
      event.currentTarget.closest('[dir="rtl"]') !== null ||
      document.documentElement.dir === 'rtl'
    const direction =
      event.key === 'ArrowRight'
        ? isRtl
          ? -1
          : 1
        : event.key === 'ArrowLeft'
          ? isRtl
            ? 1
            : -1
          : 0
    let nextIndex = index
    if (direction !== 0 || event.key === 'ArrowDown') {
      nextIndex =
        (index + (direction !== 0 ? direction : 1) + options.length) %
        options.length
    } else if (event.key === 'ArrowUp') {
      nextIndex = (index - 1 + options.length) % options.length
    } else if (event.key === 'Home') {
      nextIndex = 0
    } else if (event.key === 'End') {
      nextIndex = options.length - 1
    } else {
      return
    }

    event.preventDefault()
    const step =
      event.key === 'Home'
        ? 1
        : event.key === 'End'
          ? -1
          : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
        ? isRtl
          ? 1
          : -1
        : event.key === 'ArrowRight' || event.key === 'ArrowDown'
          ? isRtl
            ? -1
            : 1
          : 0
    const allDisabled = options.every((option) => option.disabled)
    if (allDisabled) {
      return
    }
    while (
      nextIndex !== index &&
      (options[nextIndex]?.disabled || disabled)
    ) {
      nextIndex = (nextIndex + step + options.length) % options.length
    }
    const option = options[nextIndex]
    if (option && !option.disabled) {
      onChange(option.value)
      focusOption(nextIndex)
    }
  }

  return (
    <div className={[styles.field, compact && styles.compactField].filter(Boolean).join(" ")}>
      <span className={styles.label} id={`${controlId}-label`}>
        {label}
      </span>
      <div
        className={[styles.control, compact && styles.compact].filter(Boolean).join(" ")}
        role="radiogroup"
        aria-labelledby={`${controlId}-label`}
        aria-invalid={error ? true : undefined}
        aria-disabled={disabled || undefined}
      >
        {options.map((option, index) => {
          const checked = option.value === value
          const optionDisabled = disabled || option.disabled
          return (
            <button
              key={option.value}
              ref={(element) => {
                refs.current[index] = element
              }}
              type="button"
              role="radio"
              aria-checked={checked}
              tabIndex={
                checked || (selectedIndex < 0 && index === 0) ? 0 : -1
              }
              disabled={optionDisabled}
              className={checked ? styles.selected : styles.option}
              onClick={() => onChange(option.value)}
              onKeyDown={(event) => handleKeyDown(event, index)}
            >
              {option.label}
            </button>
          )
        })}
      </div>
      {error ? (
        <span className={styles.error} role="alert">
          {error}
        </span>
      ) : null}
    </div>
  )
}
