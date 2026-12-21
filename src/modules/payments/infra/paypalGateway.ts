import { logger } from '@/modules/shared/lib/logger'
import type { iPaymentGateway, PayPalOrderStatusResponse } from '../domain'

const getBearerToken = async (): Promise<string | null> => {
  const clientId = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID
  const secret = process.env.PAYPAL_SECRET
  const oauthUrl = process.env.PAYPAL_OAUTH_URL

  if (!clientId || !secret || !oauthUrl) {
    logger.error('Faltan variables de entorno de PayPal')
    return null
  }

  const basic = Buffer.from(`${clientId}:${secret}`, 'utf-8').toString('base64')

  try {
    const response = await fetch(oauthUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Authorization: `Basic ${basic}`,
      },
      body: new URLSearchParams({ grant_type: 'client_credentials' }),
      cache: 'no-store',
    })

    if (!response.ok) {
      logger.error('PayPal rechazó la solicitud de token', { status: response.status })
      return null
    }

    const result = (await response.json()) as { access_token?: string }
    return result.access_token ?? null
  } catch (error) {
    logger.withError('No se pudo obtener el token de PayPal', error)
    return null
  }
}

const ordersUrl = () => process.env.PAYPAL_ORDERS_URL ?? ''

/** Adaptador de la API REST de PayPal (Orders v2). */
export const paypalGateway: iPaymentGateway = {
  createOrder: async ({ orderId, amount, currency }) => {
    const token = await getBearerToken()
    if (!token) return null

    try {
      const response = await fetch(ordersUrl(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          intent: 'CAPTURE',
          purchase_units: [{ invoice_id: orderId, amount: { currency_code: currency, value: amount } }],
        }),
        cache: 'no-store',
      })

      if (!response.ok) {
        logger.error('PayPal rechazó la creación del pedido', { orderId, status: response.status })
        return null
      }

      const result = (await response.json()) as { id?: string }
      return result.id ?? null
    } catch (error) {
      logger.withError('No se pudo crear el pedido en PayPal', error, { orderId })
      return null
    }
  },

  getOrder: async (transactionId) => {
    const token = await getBearerToken()
    if (!token) return null

    try {
      const response = await fetch(`${ordersUrl()}/${encodeURIComponent(transactionId)}`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
      })

      if (!response.ok) {
        logger.error('PayPal rechazó la consulta del pedido', { transactionId, status: response.status })
        return null
      }

      return (await response.json()) as PayPalOrderStatusResponse
    } catch (error) {
      logger.withError('No se pudo consultar el pedido en PayPal', error, { transactionId })
      return null
    }
  },
}
