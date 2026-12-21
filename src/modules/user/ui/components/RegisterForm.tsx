'use client'

import { useState } from 'react'
import Link from 'next/link'
import { SubmitHandler, useForm } from 'react-hook-form'
import { IoAlertCircleOutline, IoLockClosedOutline, IoMailOutline, IoPersonOutline } from 'react-icons/io5'
import { login, registerUser } from '@/modules/auth/controller/authActions'
import { AuthField } from '@/modules/auth/ui/components/AuthField'

type FormInputs = {
  name: string
  email: string
  password: string
  acceptTerms: boolean
}

const MIN_PASSWORD = 6

export const RegisterForm = () => {
  const [errorMessage, setErrorMessage] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormInputs>({ mode: 'onTouched' })

  const onSubmit: SubmitHandler<FormInputs> = async ({ name, email, password }) => {
    setErrorMessage('')

    const resp = await registerUser(name, email, password)
    if (!resp.ok) {
      setErrorMessage(resp.message)
      return
    }

    await login(email.toLowerCase(), password)
    window.location.replace('/')
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-5"
    >
      <AuthField
        id="name"
        label="Nombre completo"
        icon={IoPersonOutline}
        autoComplete="name"
        placeholder="Juan Pérez"
        error={errors.name ? 'Indica tu nombre' : undefined}
        {...register('name', { required: true })}
      />

      <AuthField
        id="email"
        type="email"
        label="Email"
        icon={IoMailOutline}
        autoComplete="email"
        placeholder="tu@email.com"
        error={errors.email ? 'Introduce un email válido' : undefined}
        {...register('email', { required: true, pattern: /^\S+@\S+\.\S+$/ })}
      />

      <AuthField
        id="password"
        type="password"
        label="Contraseña"
        icon={IoLockClosedOutline}
        autoComplete="new-password"
        placeholder="••••••••"
        hint={`Mínimo ${MIN_PASSWORD} caracteres`}
        error={errors.password ? `La contraseña debe tener al menos ${MIN_PASSWORD} caracteres` : undefined}
        {...register('password', { required: true, minLength: MIN_PASSWORD })}
      />

      <div className="space-y-1.5">
        <label className="text-on-surface-variant flex cursor-pointer items-start gap-3 text-sm">
          <input
            type="checkbox"
            className="accent-primary-fixed mt-0.5 h-5 w-5 flex-shrink-0 rounded"
            aria-invalid={!!errors.acceptTerms}
            aria-describedby={errors.acceptTerms ? 'acceptTerms-error' : undefined}
            {...register('acceptTerms', { required: true })}
          />
          Acepto los términos y condiciones y la política de privacidad.
        </label>
        {errors.acceptTerms && (
          <p
            id="acceptTerms-error"
            className="field-error"
          >
            Debes aceptar los términos para crear la cuenta
          </p>
        )}
      </div>

      {errorMessage && (
        <p
          role="alert"
          className="alert-danger"
        >
          <IoAlertCircleOutline
            className="h-4 w-4 flex-shrink-0"
            aria-hidden="true"
          />
          {errorMessage}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="btn-primary w-full py-4"
      >
        {isSubmitting ? 'Creando cuenta…' : 'Crear cuenta'}
      </button>

      <p className="text-on-surface-variant pt-2 text-center text-sm">
        ¿Ya tienes cuenta?{' '}
        <Link
          href="/auth/login"
          className="text-primary-fixed font-bold hover:underline"
        >
          Inicia sesión
        </Link>
      </p>
    </form>
  )
}
