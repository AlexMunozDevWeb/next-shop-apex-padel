import { revalidatePath } from 'next/cache'
import { canManageUsers } from '@/modules/user/domain'
import type { SessionProvider } from '@/modules/user/domain'
import {
  PAYMENT_CURRENCY,
  toGatewayAmount,
  validateCapturedPayment,
  type CreatePaymentResult,
  type iPaymentGateway,
  type iPaymentRepository,
  type PaymentResult,
} from '../domain'

export interface iPaymentController {
  createPayPalOrder: (orderId: string) => Promise<CreatePaymentResult>
  paypalCheckPayment: (transactionId: string) => Promise<PaymentResult>
}

/**
 * Controller de pagos.
 *
 * El importe y el pedido asociado nunca se toman del cliente: el pedido de
 * PayPal se crea en el servidor con el total guardado en base de datos y, al
 * verificar, se comprueba que lo capturado coincide con ese pedido.
 */
export const PaymentController = (
  repo: iPaymentRepository,
  gateway: iPaymentGateway,
  getSession: SessionProvider
): iPaymentController => ({
  createPayPalOrder: async (orderId) => {
    const session = await getSession()

    if (!session?.user) {
      return { ok: false, message: 'Debe de estar autenticado' }
    }

    const scope = canManageUsers(session.user.role) ? undefined : { userId: session.user.id }
    const order = await repo.findPayableOrder(orderId, scope)

    if (!order) return { ok: false, message: 'No existe el pedido.' }
    if (order.isPaid) return { ok: false, message: 'El pedido ya está pagado' }

    const transactionId = await gateway.createOrder({
      orderId: order.id,
      amount: toGatewayAmount(order.total),
      currency: PAYMENT_CURRENCY,
    })

    if (!transactionId) return { ok: false, message: 'No se pudo iniciar el pago en PayPal' }

    const saved = await repo.setTransactionId(order.id, transactionId)

    if (!saved.ok) return { ok: false, message: saved.message ?? 'No se pudo actualizar la orden' }

    return { ok: true, transactionId }
  },

  paypalCheckPayment: async (transactionId) => {
    const session = await getSession()

    if (!session?.user) {
      return { ok: false, message: 'Debe de estar autenticado' }
    }

    const gatewayOrder = await gateway.getOrder(transactionId)

    if (!gatewayOrder) return { ok: false, message: 'Error al verificar el pago' }

    const orderId = gatewayOrder.purchase_units?.[0]?.invoice_id

    if (!orderId) return { ok: false, message: 'La transacción no corresponde a ningún pedido' }

    const scope = canManageUsers(session.user.role) ? undefined : { userId: session.user.id }
    const order = await repo.findPayableOrder(orderId, scope)

    if (!order) return { ok: false, message: 'No existe el pedido.' }
    if (order.isPaid) return { ok: true }

    const validation = validateCapturedPayment(order, gatewayOrder)

    if (!validation.ok) return validation

    const result = await repo.markAsPaid(order.id)

    if (result.ok) {
      revalidatePath(`/orders/${order.id}`)
      revalidatePath('/orders')
    }

    return result
  },
})
