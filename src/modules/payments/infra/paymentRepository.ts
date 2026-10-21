import { prisma } from '@/modules/shared/lib/prisma'
import { logger } from '@/modules/shared/lib/logger'
import { PayPalOrderStatusResponse } from '@/modules/payments/domain'
import { iPaymentRepository } from './iPaymentRepository'

export const paymentRepository: iPaymentRepository = {
  setTransactionId: async (orderId, transactionId) => {
    try {
      const order = await prisma.order.update({
        where: { id: orderId },
        data: { transactionId },
      })

      if (!order) {
        return { ok: false, message: `No se encontró una orden con el ${orderId}` }
      }

      return { ok: true }
    } catch (error) {
      logger.withError('setTransactionId falló', error, { orderId, transactionId })
      return { ok: false, message: 'No se pudo actualizar el id de la transacción' }
    }
  },

  paypalCheckPayment: async (paypalTransactionId) => {
    const authToken = await getPayPalBearerToken()

    if (!authToken) {
      return { ok: false, message: 'No se pudo obtener token de verificación' }
    }

    const resp = await verifyPayPalPayment(paypalTransactionId, authToken)

    if (!resp) {
      return { ok: false, message: 'Error al verificar el pago' }
    }

    const { status, purchase_units } = resp
    const { invoice_id: orderId } = purchase_units[0]

    if (status !== 'COMPLETED') {
      return { ok: false, message: 'Aún no se ha pagado en PayPal' }
    }

    try {
      await prisma.order.update({
        where: { id: orderId },
        data: { isPaid: true, paidAt: new Date() },
      })

      return { ok: true }
    } catch (error) {
      logger.withError('paypalCheckPayment falló al marcar el pedido como pagado', error, { orderId })
      return { ok: false, message: '500 - El pago no se pudo realizar' }
    }
  },
}

const getPayPalBearerToken = async (): Promise<string | null> => {
  const PAYPAL_CLIENT_ID = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID
  const PAYPAL_SECRET = process.env.PAYPAL_SECRET
  const oauth2Url = process.env.PAYPAL_OAUTH_URL ?? ''

  const base64Token = Buffer.from(`${PAYPAL_CLIENT_ID}:${PAYPAL_SECRET}`, 'utf-8').toString('base64')

  const myHeaders = new Headers()
  myHeaders.append('Content-Type', 'application/x-www-form-urlencoded')
  myHeaders.append('Authorization', `Basic ${base64Token}`)

  const urlencoded = new URLSearchParams()
  urlencoded.append('grant_type', 'client_credentials')

  const requestOptions = {
    method: 'POST',
    headers: myHeaders,
    body: urlencoded,
  }

  try {
    const result = await fetch(oauth2Url, {
      ...requestOptions,
      cache: 'no-store',
    }).then((r) => r.json())
    return result.access_token
  } catch (error) {
    logger.withError('getPayPalBearerToken falló', error)
    return null
  }
}

const verifyPayPalPayment = async (
  paypalTransactionId: string,
  bearerToken: string
): Promise<PayPalOrderStatusResponse | null> => {
  const paypalOrderUrl = `${process.env.PAYPAL_ORDERS_URL}/${paypalTransactionId}`

  const myHeaders = new Headers()
  myHeaders.append('Authorization', `Bearer ${bearerToken}`)

  const requestOptions = {
    method: 'GET',
    headers: myHeaders,
  }

  try {
    const resp = await fetch(paypalOrderUrl, {
      ...requestOptions,
      cache: 'no-store',
    }).then((r) => r.json())

    return resp
  } catch (error) {
    logger.withError('verifyPayPalPayment falló', error, { paypalTransactionId })
    return null
  }
}
