import { describe, expect, it } from 'vitest'
import { parseServerEnv, paypalConfig } from './env'

const base = { DATABASE_URL: 'postgresql://u:p@localhost:5432/db' }

describe('parseServerEnv', () => {
  it('aplica valores por defecto', () => {
    const env = parseServerEnv(base)

    expect(env.LOG_LEVEL).toBe('info')
    expect(env.NEXT_PUBLIC_SITE_URL).toBe('http://localhost:3000')
  })

  it('falla con un mensaje claro si falta DATABASE_URL', () => {
    expect(() => parseServerEnv({})).toThrowError(/DATABASE_URL/)
  })

  it('trata las variables vacías como no definidas', () => {
    expect(() => parseServerEnv({ DATABASE_URL: '' })).toThrowError(/DATABASE_URL/)
  })

  it('rechaza un nivel de log desconocido', () => {
    expect(() => parseServerEnv({ ...base, LOG_LEVEL: 'verbose' })).toThrowError(/LOG_LEVEL/)
  })
})

describe('paypalConfig', () => {
  it('devuelve null si la configuración está incompleta', () => {
    expect(paypalConfig(parseServerEnv({ ...base, PAYPAL_SECRET: 's' }))).toBeNull()
  })

  it('devuelve la configuración completa', () => {
    const env = parseServerEnv({
      ...base,
      NEXT_PUBLIC_PAYPAL_CLIENT_ID: 'id',
      PAYPAL_SECRET: 's',
      PAYPAL_OAUTH_URL: 'https://api-m.sandbox.paypal.com/v1/oauth2/token',
      PAYPAL_ORDERS_URL: 'https://api-m.sandbox.paypal.com/v2/checkout/orders',
    })

    expect(paypalConfig(env)?.clientId).toBe('id')
  })
})
