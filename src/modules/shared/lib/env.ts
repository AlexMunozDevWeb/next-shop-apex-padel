import { z } from 'zod'

/**
 * Variables de entorno del servidor, validadas una sola vez.
 *
 * Las obligatorias hacen fallar el arranque con un mensaje claro en lugar de
 * provocar errores confusos más tarde (p. ej. "postgresql://undefined").
 */
const serverEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL es obligatoria'),
  NEXT_PUBLIC_SITE_URL: z.string().url().default('http://localhost:3000'),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  NEXT_PUBLIC_PAYPAL_CLIENT_ID: z.string().optional(),
  PAYPAL_SECRET: z.string().optional(),
  PAYPAL_OAUTH_URL: z.string().url().optional(),
  PAYPAL_ORDERS_URL: z.string().url().optional(),
  CLOUDINARY_URL: z.string().optional(),
})

export type ServerEnv = z.infer<typeof serverEnvSchema>

export const parseServerEnv = (raw: Record<string, string | undefined>): ServerEnv => {
  // Las variables vacías se tratan como no definidas.
  const cleaned = Object.fromEntries(Object.entries(raw).filter(([, value]) => value !== undefined && value !== ''))
  const parsed = serverEnvSchema.safeParse(cleaned)

  if (!parsed.success) {
    const details = parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join('; ')
    throw new Error(`Variables de entorno no válidas → ${details}`)
  }

  return parsed.data
}

let cached: ServerEnv | undefined

export const serverEnv = (): ServerEnv => {
  cached ??= parseServerEnv(process.env)
  return cached
}

export type PayPalConfig = { clientId: string; secret: string; oauthUrl: string; ordersUrl: string }

/** Configuración de PayPal, o null si falta alguna variable. */
export const paypalConfig = (env: ServerEnv = serverEnv()): PayPalConfig | null => {
  const { NEXT_PUBLIC_PAYPAL_CLIENT_ID, PAYPAL_SECRET, PAYPAL_OAUTH_URL, PAYPAL_ORDERS_URL } = env

  if (!NEXT_PUBLIC_PAYPAL_CLIENT_ID || !PAYPAL_SECRET || !PAYPAL_OAUTH_URL || !PAYPAL_ORDERS_URL) return null

  return {
    clientId: NEXT_PUBLIC_PAYPAL_CLIENT_ID,
    secret: PAYPAL_SECRET,
    oauthUrl: PAYPAL_OAUTH_URL,
    ordersUrl: PAYPAL_ORDERS_URL,
  }
}
