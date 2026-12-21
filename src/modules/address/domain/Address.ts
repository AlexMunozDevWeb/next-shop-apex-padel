import { z } from 'zod'

export type Address = {
  firstName: string
  lastName: string
  address: string
  address2?: string
  postalCode: string
  city: string
  country: string
  phone: string
}

export type UserId = string

export type AddressResult = { ok: true } | { ok: false; message: string }
export type SetAddressResult = { ok: true; address: Address } | { ok: false; message: string }

const requiredText = (max: number) => z.string().trim().min(1).max(max)

/** Regla de validación de una dirección de envío. */
export const addressSchema = z.object({
  firstName: requiredText(100),
  lastName: requiredText(100),
  address: requiredText(255),
  address2: z
    .string()
    .trim()
    .max(255)
    .optional()
    .transform((value) => value || undefined),
  postalCode: requiredText(20),
  city: requiredText(100),
  country: z.string().trim().min(2).max(3),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d\s()-]{6,20}$/, 'Teléfono no válido'),
})

export const parseAddress = (input: unknown): { ok: true; address: Address } | { ok: false; message: string } => {
  const parsed = addressSchema.safeParse(input)

  if (!parsed.success) {
    const issue = parsed.error.issues[0]
    return { ok: false, message: `${issue?.path.join('.') || 'dirección'}: ${issue?.message ?? 'no válida'}` }
  }

  return { ok: true, address: parsed.data }
}

/** Puerto de persistencia de direcciones. */
export interface iAddressRepository {
  getUserAddress: (userId: UserId) => Promise<Address | null>
  deleteUserAddress: (userId: UserId) => Promise<AddressResult>
  setUserAddress: (address: Address, userId: UserId) => Promise<SetAddressResult>
}
