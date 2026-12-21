'use client'

import { useActionState, useEffect } from 'react'
import { IoAlertCircleOutline, IoLockClosedOutline, IoMailOutline } from 'react-icons/io5'
import { authenticate } from '@/modules/auth/controller/authActions'
import { AuthField } from './AuthField'

export const LoginForm = () => {
  const [result, formAction, isPending] = useActionState(authenticate, undefined)

  useEffect(() => {
    if (result === 'Success') {
      window.location.replace('/')
    }
  }, [result])

  const hasError = result !== undefined && result !== 'Success'

  return (
    <form
      action={formAction}
      className="space-y-5"
    >
      <AuthField
        id="email"
        type="email"
        name="email"
        label="Email"
        icon={IoMailOutline}
        autoComplete="email"
        placeholder="tu@email.com"
        required
      />

      <AuthField
        id="password"
        type="password"
        name="password"
        label="Contraseña"
        icon={IoLockClosedOutline}
        autoComplete="current-password"
        placeholder="••••••••"
        required
      />

      {hasError && (
        <p
          role="alert"
          className="alert-danger"
        >
          <IoAlertCircleOutline
            className="h-4 w-4 flex-shrink-0"
            aria-hidden="true"
          />
          {result === 'Invalid credentials'
            ? 'Email o contraseña incorrectos.'
            : 'No hemos podido iniciar sesión. Inténtalo de nuevo.'}
        </p>
      )}

      <button
        type="submit"
        className="btn-primary w-full py-4"
        disabled={isPending}
      >
        {isPending ? 'Iniciando sesión…' : 'Iniciar sesión'}
      </button>
    </form>
  )
}
