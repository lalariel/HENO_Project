import {
  forwardRef,
  useId,
  useState,
  type ChangeEventHandler,
  type FocusEventHandler,
  type InputHTMLAttributes,
  type ReactNode,
  type Ref,
  type TextareaHTMLAttributes,
} from 'react'
import styles from './Input.module.css'

export type InputType =
  | 'text'
  | 'email'
  | 'password'
  | 'number'
  | 'date'
  | 'tel'
  | 'search'

export interface InputProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'size' | 'type' | 'onChange' | 'onBlur'
  > {
  label?: ReactNode
  type?: InputType
  error?: ReactNode
  helperText?: ReactNode
  startIcon?: ReactNode
  endIcon?: ReactNode
  fullWidth?: boolean
  multiline?: boolean
  rows?: number
  cols?: number
  wrap?: 'hard' | 'soft' | 'off'
  onChange?: ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement>
  onBlur?: FocusEventHandler<HTMLInputElement | HTMLTextAreaElement>
}

export type InputRef = HTMLInputElement | HTMLTextAreaElement

function EyeIcon({ hidden }: { hidden: boolean }) {
  return hidden ? (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3.4 3.4 20.6 20.6" />
      <path d="M10.6 10.7a2 2 0 0 0 2.7 2.7" />
      <path d="M9.4 5.2A10.8 10.8 0 0 1 12 5c5.5 0 9 7 9 7a16.3 16.3 0 0 1-2.1 3.2M6.2 6.2C3.9 7.8 2.5 10.3 2 12c0 0 3.5 7 10 7 1.2 0 2.3-.2 3.3-.6" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

export const Input = forwardRef<InputRef, InputProps>(
  (
    {
      label,
      id,
      name,
      type = 'text',
      placeholder,
      value,
      defaultValue,
      onChange,
      onBlur,
      required,
      disabled,
      readOnly,
      error,
      helperText,
      autoComplete,
      dir,
      startIcon,
      endIcon,
      fullWidth = false,
      multiline = false,
      rows = 4,
      cols,
      wrap,
      min,
      max,
      step,
      className,
      'aria-describedby': ariaDescribedBy,
      ...nativeProps
    },
    ref,
  ) => {
    const generatedId = useId()
    const inputId = id ?? `input-${generatedId}`
    const messageId = `${inputId}-message`
    const [passwordVisible, setPasswordVisible] = useState(false)

    const resolvedType =
      type === 'password' && passwordVisible ? 'text' : type
    const resolvedDirection =
      dir ??
      (type === 'email' ||
      type === 'number' ||
      type === 'tel' ||
      type === 'date'
        ? 'ltr'
        : undefined)
    const hasError = Boolean(error)
    const message = error || helperText
    const describedBy = [
      ariaDescribedBy,
      message ? messageId : '',
    ]
      .filter(Boolean)
      .join(' ')
    const hasEndAction =
      Boolean(endIcon) || type === 'password'
    const controlClassNames = [
      styles.control,
      startIcon ? styles.hasStartIcon : '',
      hasEndAction ? styles.hasEndAction : '',
      hasError ? styles.controlError : '',
      multiline ? styles.controlMultiline : '',
      className ?? '',
    ]
      .filter(Boolean)
      .join(' ')

    const commonProps = {
      id: inputId,
      name,
      placeholder,
      value,
      defaultValue,
      onChange,
      onBlur,
      required,
      disabled,
      readOnly,
      autoComplete,
      dir: resolvedDirection,
      'aria-invalid': hasError || undefined,
      'aria-describedby': describedBy || undefined,
      'aria-errormessage': hasError ? messageId : undefined,
    }

    const textareaNativeProps =
      nativeProps as TextareaHTMLAttributes<HTMLTextAreaElement>

    const control = multiline ? (
      <textarea
        {...commonProps}
        {...textareaNativeProps}
        ref={ref as Ref<HTMLTextAreaElement>}
        rows={rows}
        cols={cols}
        wrap={wrap}
        className={controlClassNames}
      />
    ) : (
      <input
        {...commonProps}
        {...nativeProps}
        ref={ref as Ref<HTMLInputElement>}
        type={resolvedType}
        min={min}
        max={max}
        step={step}
        className={controlClassNames}
      />
    )

    return (
      <div className={fullWidth ? styles.fieldFullWidth : styles.field}>
        {label ? (
          <label className={styles.label} htmlFor={inputId}>
            {label}
            {required ? <span aria-hidden="true"> *</span> : null}
          </label>
        ) : null}

        <div className={styles.controlWrap}>
          {startIcon ? (
            <span className={styles.startIcon} aria-hidden="true">
              {startIcon}
            </span>
          ) : null}

          {control}

          {hasEndAction ? (
            <span className={styles.endActions}>
              {endIcon ? (
                <span className={styles.endIcon} aria-hidden="true">
                  {endIcon}
                </span>
              ) : null}
              {type === 'password' ? (
                <button
                  className={styles.passwordToggle}
                  type="button"
                  aria-label={
                    passwordVisible ? 'הסתרת סיסמה' : 'הצגת סיסמה'
                  }
                  aria-controls={inputId}
                  aria-pressed={passwordVisible}
                  onClick={() => setPasswordVisible((visible) => !visible)}
                >
                  <EyeIcon hidden={passwordVisible} />
                </button>
              ) : null}
            </span>
          ) : null}
        </div>

        {message ? (
          <p
            id={messageId}
            className={
              hasError ? styles.errorMessage : styles.helperMessage
            }
            role={hasError ? 'alert' : undefined}
          >
            {hasError ? (
              <svg
                className={styles.messageIcon}
                viewBox="0 0 20 20"
                aria-hidden="true"
              >
                <circle cx="10" cy="10" r="8" />
                <path d="M10 5.5v5.2M10 14.1h.01" />
              </svg>
            ) : null}
            <span>{message}</span>
          </p>
        ) : null}
      </div>
    )
  },
)

Input.displayName = 'Input'
