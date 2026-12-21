'use server'

import { serverPaymentController } from './serverPaymentController'

export const createPayPalOrder = async (orderId: string) => {
  return serverPaymentController().createPayPalOrder(orderId)
}

export const paypalCheckPayment = async (transactionId: string) => {
  return serverPaymentController().paypalCheckPayment(transactionId)
}
