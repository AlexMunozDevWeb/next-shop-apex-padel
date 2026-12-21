import { forwardRef } from 'react'
import type { IconType } from 'react-icons'

interface Props extends React.InputHTMLAttributes<HTMLInputElement> {
  id: string
  label: string
  icon: IconType
  error?: string
  hint?: string
}

/** Campo de formulario con icono, etiqueta asociada y mensaje de error accesible. */
export const AuthField = forwardRef<HTMLInputElement, Props>(function AuthField(
  { id, label, icon: Icon, error, hint, ...inputProps },
  ref
) {
  const describedBy = [error ? `${id}-error` : null, hint ? `${id}-hint` : null].filter(Boolean).join(' ') || undefined

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="field-label"
      >
        {label}
      </label>
      <div className="relative">
        <Icon
          aria-hidden="true"
          className="text-on-surface-variant pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2"
        />
        <input
          ref={ref}
          id={id}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          className="field-input pl-12"
          {...inputProps}
        />
      </div>
      {hint && !error && (
        <p
          id={`${id}-hint`}
          className="text-on-surface-variant text-xs"
        >
          {hint}
        </p>
      )}
      {error && (
        <p
          id={`${id}-error`}
          className="field-error"
        >
          {error}
        </p>
      )}
    </div>
  )
})
