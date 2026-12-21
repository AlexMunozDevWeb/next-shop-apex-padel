import { prisma } from '@/modules/shared/lib/prisma'
import { logger } from '@/modules/shared/lib/logger'
import type { iPaymentRepository } from '../domain'

export const paymentRepository: iPaymentRepository = {
  findPayableOrder: async (orderId, scope) => {
    try {
      return await prisma.order.findFirst({
        where: { id: orderId, ...(scope ? { userId: scope.userId } : {}) },
        select: { id: true, userId: true, total: true, isPaid: true, transactionId: true },
      })
    } catch (error) {
      logger.withError('findPayableOrder falló', error, { orderId, scopedUserId: scope?.userId })
      return null
    }
  },

  setTransactionId: async (orderId, transactionId) => {
    try {
      await prisma.order.update({ where: { id: orderId }, data: { transactionId } })
      return { ok: true }
    } catch (error) {
      logger.withError('setTransactionId falló', error, { orderId, transactionId })
      return { ok: false, message: 'No se pudo actualizar el id de la transacción' }
    }
  },

  markAsPaid: async (orderId) => {
    try {
      // `isPaid: false` en el filtro hace la operación idempotente.
      await prisma.order.updateMany({
        where: { id: orderId, isPaid: false },
        data: { isPaid: true, paidAt: new Date() },
      })
      return { ok: true }
    } catch (error) {
      logger.withError('markAsPaid falló', error, { orderId })
      return { ok: false, message: 'El pago no se pudo registrar' }
    }
  },
}
