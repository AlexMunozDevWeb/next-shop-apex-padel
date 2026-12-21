import { z } from 'zod'

export type AuthResult = { ok: true } | { ok: false; message: string }

export type RegisterResult =
  | { ok: true; user: { id: string; name: string; email: string }; message: string }
  | { ok: false; message: string }

export type LoginFormResult = 'Success' | 'Invalid credentials' | 'Unknown error'

export const MIN_PASSWORD_LENGTH = 6

export const credentialsSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(MIN_PASSWORD_LENGTH).max(128),
})

export const registerSchema = credentialsSchema.extend({
  name: z.string().trim().min(1).max(100),
})

export type RegisterInput = z.infer<typeof registerSchema>

export const parseRegisterInput = (
  input: unknown
): { ok: true; data: RegisterInput } | { ok: false; message: string } => {
  const parsed = registerSchema.safeParse(input)

  if (!parsed.success) {
    const field = parsed.error.issues[0]?.path.join('.') || 'formulario'
    return { ok: false, message: `El campo ${field} no es válido` }
  }

  return { ok: true, data: parsed.data }
}
