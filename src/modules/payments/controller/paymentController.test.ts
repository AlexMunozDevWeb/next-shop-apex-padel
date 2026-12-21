import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PaymentController } from './paymentController'
import type { iPaymentGateway, iPaymentRepository, PayPalOrderStatusResponse } from '../domain'
import type { SessionProvider } from '@/modules/user/domain'

vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))

const order = { id: 'order-1', userId: 'user-1', total: 115, isPaid: false, transactionId: 'pp-1' }

const paidGatewayOrder = (value = '115.00') =>
  ({
    id: 'pp-1',
    status: 'COMPLETED',
    purchase_units: [{ invoice_id: 'order-1', amount: { currency_code: 'EUR', value } }],
  }) as unknown as PayPalOrderStatusResponse

const sessionProvider = (user: { id: string; role: string } | null): SessionProvider =>
  vi.fn(async () => (user ? { user } : null))

describe('PaymentController', () => {
  let repo: iPaymentRepository
  let gateway: iPaymentGateway

  beforeEach(() => {
    repo = {
      findPayableOrder: vi.fn().mockResolvedValue(order),
      setTransactionId: vi.fn().mockResolvedValue({ ok: true }),
      markAsPaid: vi.fn().mockResolvedValue({ ok: true }),
    }
    gateway = {
      createOrder: vi.fn().mockResolvedValue('pp-1'),
      getOrder: vi.fn().mockResolvedValue(paidGatewayOrder()),
    }
  })

  describe('createPayPalOrder', () => {
    it('exige sesión', async () => {
      const result = await PaymentController(repo, gateway, sessionProvider(null)).createPayPalOrder('order-1')

      expect(result.ok).toBe(false)
      expect(gateway.createOrder).not.toHaveBeenCalled()
    })

    it('acota la búsqueda del pedido al usuario no admin', async () => {
      await PaymentController(repo, gateway, sessionProvider({ id: 'user-2', role: 'user' })).createPayPalOrder(
        'order-1'
      )

      expect(repo.findPayableOrder).toHaveBeenCalledWith('order-1', { userId: 'user-2' })
    })

    it('rechaza pagar un pedido ajeno', async () => {
      vi.mocked(repo.findPayableOrder).mockResolvedValue(null)

      const result = await PaymentController(
        repo,
        gateway,
        sessionProvider({ id: 'user-2', role: 'user' })
      ).createPayPalOrder('order-1')

      expect(result.ok).toBe(false)
      expect(gateway.createOrder).not.toHaveBeenCalled()
    })

    it('crea el pago con el total guardado del pedido', async () => {
      const result = await PaymentController(
        repo,
        gateway,
        sessionProvider({ id: 'user-1', role: 'user' })
      ).createPayPalOrder('order-1')

      expect(result).toEqual({ ok: true, transactionId: 'pp-1' })
      expect(gateway.createOrder).toHaveBeenCalledWith({ orderId: 'order-1', amount: '115.00', currency: 'EUR' })
      expect(repo.setTransactionId).toHaveBeenCalledWith('order-1', 'pp-1')
    })
  })

  describe('paypalCheckPayment', () => {
    it('exige sesión', async () => {
      const result = await PaymentController(repo, gateway, sessionProvider(null)).paypalCheckPayment('pp-1')

      expect(result.ok).toBe(false)
      expect(repo.markAsPaid).not.toHaveBeenCalled()
    })

    it('no marca como pagado si el importe no coincide', async () => {
      vi.mocked(gateway.getOrder).mockResolvedValue(paidGatewayOrder('0.01'))

      const result = await PaymentController(
        repo,
        gateway,
        sessionProvider({ id: 'user-1', role: 'user' })
      ).paypalCheckPayment('pp-1')

      expect(result.ok).toBe(false)
      expect(repo.markAsPaid).not.toHaveBeenCalled()
    })

    it('no marca como pagado un pedido ajeno', async () => {
      vi.mocked(repo.findPayableOrder).mockResolvedValue(null)

      const result = await PaymentController(
        repo,
        gateway,
        sessionProvider({ id: 'user-2', role: 'user' })
      ).paypalCheckPayment('pp-1')

      expect(result.ok).toBe(false)
      expect(repo.findPayableOrder).toHaveBeenCalledWith('order-1', { userId: 'user-2' })
      expect(repo.markAsPaid).not.toHaveBeenCalled()
    })

    it('marca como pagado un pago válido', async () => {
      const result = await PaymentController(
        repo,
        gateway,
        sessionProvider({ id: 'user-1', role: 'user' })
      ).paypalCheckPayment('pp-1')

      expect(result.ok).toBe(true)
      expect(repo.markAsPaid).toHaveBeenCalledWith('order-1')
    })
  })
})
