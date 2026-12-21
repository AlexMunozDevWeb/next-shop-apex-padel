'use client'

import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useRouter } from 'next/navigation'
import clsx from 'clsx'
import { IoAlertCircleOutline } from 'react-icons/io5'

import { Address } from '@/modules/address/domain'
import { Country } from '@/modules/country/domain'
import { useAddressStore } from '@/modules/store'
import { deleteUserAddressAction, setUserAddressAction } from '@/modules/address/controller/addressActions'

interface FormInputs {
  firstName: string
  lastName: string
  address: string
  address2?: string
  postalCode: string
  city: string
  country: string
  phone: string
  rememberAddress: boolean
}

interface Props {
  countries: Country[]
  userStoredAddress?: Partial<Address>
}

type TextField = {
  name: Exclude<keyof FormInputs, 'country' | 'rememberAddress'>
  label: string
  placeholder: string
  autoComplete: string
  required: boolean
  wide?: boolean
  type?: string
}

const TEXT_FIELDS: TextField[] = [
  { name: 'firstName', label: 'Nombre', placeholder: 'Juan', autoComplete: 'given-name', required: true },
  { name: 'lastName', label: 'Apellidos', placeholder: 'Pérez', autoComplete: 'family-name', required: true },
  {
    name: 'address',
    label: 'Dirección',
    placeholder: 'Calle Principal 123, 4ºB',
    autoComplete: 'address-line1',
    required: true,
    wide: true,
  },
  {
    name: 'address2',
    label: 'Dirección (línea 2, opcional)',
    placeholder: 'Edificio A, puerta 2',
    autoComplete: 'address-line2',
    required: false,
    wide: true,
  },
  { name: 'postalCode', label: 'Código postal', placeholder: '28001', autoComplete: 'postal-code', required: true },
  { name: 'city', label: 'Ciudad', placeholder: 'Madrid', autoComplete: 'address-level2', required: true },
]

export const AddressForm = ({ countries, userStoredAddress = {} }: Props) => {
  const router = useRouter()
  const [errorMessage, setErrorMessage] = useState('')

  const {
    handleSubmit,
    register,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormInputs>({
    mode: 'onTouched',
    defaultValues: {
      ...userStoredAddress,
      rememberAddress: false,
    },
  })

  const setAddress = useAddressStore((state) => state.setAddress)
  const address = useAddressStore((state) => state.address)

  useEffect(() => {
    if (address.firstName) {
      reset(address)
    }
  }, [address, reset])

  const onSubmit = async (data: FormInputs) => {
    const { rememberAddress, ...restAddress } = data
    setAddress(restAddress)
    setErrorMessage('')

    const result = rememberAddress ? await setUserAddressAction(restAddress) : await deleteUserAddressAction()

    if (!result.ok) {
      setErrorMessage(result.message)
      return
    }

    router.push('/checkout')
  }

  const fieldError = (name: keyof FormInputs) =>
    errors[name] ? (
      <p
        id={`${name}-error`}
        className="field-error"
      >
        Este campo es obligatorio
      </p>
    ) : null

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="card space-y-6 p-6"
    >
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {TEXT_FIELDS.map((field) => (
          <div
            key={field.name}
            className={clsx('flex flex-col gap-1.5', { 'sm:col-span-2': field.wide })}
          >
            <label
              htmlFor={field.name}
              className="field-label"
            >
              {field.label}
            </label>
            <input
              id={field.name}
              type={field.type ?? 'text'}
              placeholder={field.placeholder}
              autoComplete={field.autoComplete}
              aria-invalid={!!errors[field.name]}
              aria-describedby={errors[field.name] ? `${field.name}-error` : undefined}
              className="field-input"
              {...register(field.name, { required: field.required })}
            />
            {fieldError(field.name)}
          </div>
        ))}

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="country"
            className="field-label"
          >
            País
          </label>
          <select
            id="country"
            autoComplete="country"
            aria-invalid={!!errors.country}
            aria-describedby={errors.country ? 'country-error' : undefined}
            className="field-input"
            {...register('country', { required: true })}
          >
            <option value="">Selecciona un país</option>
            {countries.map((country) => (
              <option
                key={country.id}
                value={country.id}
              >
                {country.name}
              </option>
            ))}
          </select>
          {fieldError('country')}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="phone"
            className="field-label"
          >
            Teléfono
          </label>
          <input
            id="phone"
            type="tel"
            placeholder="+34 600 000 000"
            autoComplete="tel"
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? 'phone-error' : undefined}
            className="field-input"
            {...register('phone', { required: true })}
          />
          {fieldError('phone')}
        </div>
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

      <div className="border-surface-highest flex flex-col gap-4 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">
        <label className="text-on-surface flex cursor-pointer items-center gap-3 text-sm">
          <input
            type="checkbox"
            className="accent-primary-fixed h-5 w-5 rounded"
            {...register('rememberAddress')}
          />
          Guardar como dirección habitual
        </label>

        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary px-8"
        >
          {isSubmitting ? 'Guardando…' : 'Continuar'}
        </button>
      </div>
    </form>
  )
}
