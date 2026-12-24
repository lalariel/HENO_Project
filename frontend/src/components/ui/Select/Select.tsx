import {
  forwardRef,
  useId,
  type ReactNode,
  type SelectHTMLAttributes,
} from 'react'
import inputStyles from '../Input/Input.module.css'
import styles from './Select.module.css'

export interface SelectOption {
  value: string | number
  label: ReactNode
  disabled?: boolean
}

export interface SelectProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'children'> {
  label?: ReactNode
  options: SelectOption[]
  placeholder?: ReactNode
  error?: ReactNode
  helperText?: ReactNode
  fullWidth?: boolean
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      label,
      id,
      name,
      options,
      placeholder,
      value,
      defaultValue,
      onChange,
      disabled,
      required,
      error,
      helperText,
      fullWidth = false,
      className,
      'aria-describedby': ariaDescribedBy,
      ...nativeProps
    },
    ref,
  ) => {
    const generatedId = useId()
    const selectId = id ?? `select-${generatedId}`
    const messageId = `${selectId}-message`
    const hasError = Boolean(error)
    const message = error || helperText
    const describedBy = [
      ariaDescribedBy,
      message ? messageId : '',
    ]
      .filter(Boolean)
      .join(' ')
    const controlClassNames = [
      inputStyles.control,
      styles.select,
      hasError ? inputStyles.controlError : '',
      className ?? '',
    ]
      .filter(Boolean)
      .join(' ')

    return (
      <div
        className={
          fullWidth ? inputStyles.fieldFullWidth : inputStyles.field
        }
      >
        {label ? (
          <label className={inputStyles.label} htmlFor={selectId}>
            {label}
            {required ? <span aria-hidden="true"> *</span> : null}
          </label>
        ) : null}

        <div className={styles.selectWrap}>
          <select
            {...nativeProps}
            ref={ref}
            id={selectId}
            name={name}
            value={value}
            defaultValue={defaultValue}
            onChange={onChange}
            disabled={disabled}
            required={required}
            className={controlClassNames}
            aria-invalid={hasError || undefined}
            aria-describedby={describedBy || undefined}
            aria-errormessage={hasError ? messageId : undefined}
          >
            {placeholder ? (
              <option value="" disabled>
                {placeholder}
              </option>
            ) : null}
            {options.map((option) => (
              <option
                key={String(option.value)}
                value={option.value}
                disabled={option.disabled}
              >
                {option.label}
              </option>
            ))}
          </select>

          <svg
            className={styles.chevron}
            viewBox="0 0 20 20"
            aria-hidden="true"
          >
            <path d="m5.5 7.5 4.5 4.5 4.5-4.5" />
          </svg>
        </div>

        {message ? (
          <p
            id={messageId}
            className={
              hasError
                ? inputStyles.errorMessage
                : inputStyles.helperMessage
            }
            role={hasError ? 'alert' : undefined}
          >
            {hasError ? (
              <svg
                className={inputStyles.messageIcon}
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

Select.displayName = 'Select'
