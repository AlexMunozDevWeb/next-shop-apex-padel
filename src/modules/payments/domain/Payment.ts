import type { PayPalOrderStatusResponse } from './PayPal'

export type PaymentResult = {
  ok: boolean
  message?: string
}

export type CreatePaymentResult = { ok: true; transactionId: string } | { ok: false; message: string }

export const PAYMENT_CURRENCY = 'EUR'

/** Pedido tal y como lo necesita el flujo de pago. */
export type PayableOrder = {
  id: string
  userId: string
  total: number
  isPaid: boolean
  transactionId?: string | null
}

export type OrderScope = { userId: string }

/** Puerto de persistencia de pagos. */
export interface iPaymentRepository {
  findPayableOrder: (orderId: string, scope?: OrderScope) => Promise<PayableOrder | null>
  setTransactionId: (orderId: string, transactionId: string) => Promise<PaymentResult>
  markAsPaid: (orderId: string) => Promise<PaymentResult>
}

/** Puerto de la pasarela de pago (PayPal). */
export interface iPaymentGateway {
  createOrder: (input: { orderId: string; amount: string; currency: string }) => Promise<string | null>
  getOrder: (transactionId: string) => Promise<PayPalOrderStatusResponse | null>
}

/** Importe en el formato que exige la pasarela: dos decimales, punto decimal. */
export const toGatewayAmount = (amount: number): string => (Math.round(amount * 100) / 100).toFixed(2)

/**
 * Comprueba que el pago capturado en la pasarela corresponde exactamente al
 * pedido: misma transacción, estado completado, mismo importe y moneda.
 *
 * Es la regla que impide marcar como pagado un pedido con un pago por otro
 * importe o asociado a otro pedido.
 */
export const validateCapturedPayment = (
  order: PayableOrder,
  gatewayOrder: PayPalOrderStatusResponse
): PaymentResult => {
  if (!order.transactionId || order.transactionId !== gatewayOrder.id) {
    return { ok: false, message: 'La transacción no corresponde a este pedido' }
  }

  if (gatewayOrder.status !== 'COMPLETED') {
    return { ok: false, message: 'Aún no se ha pagado en PayPal' }
  }

  const unit = gatewayOrder.purchase_units?.[0]

  if (!unit || unit.invoice_id !== order.id) {
    return { ok: false, message: 'La transacción no corresponde a este pedido' }
  }

  // El importe capturado es el de la captura; si no viene, el de la unidad.
  const captured = unit.payments?.captures?.[0]?.amount ?? unit.amount

  if (!captured || captured.currency_code !== PAYMENT_CURRENCY) {
    return { ok: false, message: 'La moneda del pago no es válida' }
  }

  if (captured.value !== toGatewayAmount(order.total)) {
    return { ok: false, message: 'El importe pagado no coincide con el total del pedido' }
  }

  return { ok: true }
}
