import { beforeEach, describe, expect, it, vi } from 'vitest'
import { OrderController } from './orderController'
import type { iOrderRepository } from '../domain'
import type { SessionProvider } from '@/modules/user/domain'

const buildRepo = (): iOrderRepository =>
  ({
    placeOrder: vi.fn().mockResolvedValue({ ok: true, order: { id: 'order-1' } }),
    getOrderById: vi.fn().mockResolvedValue({ ok: true, order: { id: 'order-1' } }),
    getOrdersByUser: vi.fn().mockResolvedValue({ ok: true, orders: [] }),
    getPaginatedOrders: vi.fn().mockResolvedValue({ ok: true, orders: [] }),
  }) as unknown as iOrderRepository

const sessionProvider = (user: { id: string; role: string } | null): SessionProvider =>
  vi.fn(async () => (user ? { user } : null))

describe('OrderController', () => {
  let repo: iOrderRepository

  beforeEach(() => {
    repo = buildRepo()
  })

  describe('placeOrder', () => {
    it('rechaza la operación si no hay sesión', async () => {
      const controller = OrderController(repo, sessionProvider(null))

      const result = await controller.placeOrder([{ productId: 'p1', quantity: 1, size: 'M' }], {
        firstName: 'Ada',
        lastName: 'Lovelace',
        address: 'Calle 1',
        postalCode: '28001',
        city: 'Madrid',
        country: 'es',
        phone: '600000000',
      })

      expect(result.ok).toBe(false)
      expect(repo.placeOrder).not.toHaveBeenCalled()
    })

    it('delega en el repositorio con el id de la sesión', async () => {
      const controller = OrderController(repo, sessionProvider({ id: 'user-1', role: 'user' }))

      const address = {
        firstName: 'Ada',
        lastName: 'Lovelace',
        address: 'Calle 1',
        postalCode: '28001',
        city: 'Madrid',
        country: 'es',
        phone: '600000000',
      }

      const result = await controller.placeOrder([{ productId: 'p1', quantity: 1, size: 'M' }], address)

      expect(result.ok).toBe(true)
      expect(repo.placeOrder).toHaveBeenCalledWith('user-1', [{ productId: 'p1', quantity: 1, size: 'M' }], address)
    })

    it('rechaza cantidades negativas sin tocar el repositorio', async () => {
      const controller = OrderController(repo, sessionProvider({ id: 'user-1', role: 'user' }))

      const result = await controller.placeOrder([{ productId: 'p1', quantity: -5, size: 'M' }], {
        firstName: 'Ada',
        lastName: 'Lovelace',
        address: 'Calle 1',
        postalCode: '28001',
        city: 'Madrid',
        country: 'es',
        phone: '600000000',
      })

      expect(result.ok).toBe(false)
      expect(repo.placeOrder).not.toHaveBeenCalled()
    })
  })

  describe('getOrderById', () => {
    it('exige sesión', async () => {
      const controller = OrderController(repo, sessionProvider(null))

      const result = await controller.getOrderById('order-1')

      expect(result.ok).toBe(false)
      expect(repo.getOrderById).not.toHaveBeenCalled()
    })

    it('acota la consulta al usuario cuando no es admin', async () => {
      const controller = OrderController(repo, sessionProvider({ id: 'user-1', role: 'user' }))

      await controller.getOrderById('order-1')

      expect(repo.getOrderById).toHaveBeenCalledWith('order-1', { userId: 'user-1' })
    })

    it('no acota la consulta cuando es admin', async () => {
      const controller = OrderController(repo, sessionProvider({ id: 'admin-1', role: 'admin' }))

      await controller.getOrderById('order-1')

      expect(repo.getOrderById).toHaveBeenCalledWith('order-1', undefined)
    })
  })

  describe('getPaginatedOrders', () => {
    it('exige rol admin', async () => {
      const controller = OrderController(repo, sessionProvider({ id: 'user-1', role: 'user' }))

      const result = await controller.getPaginatedOrders()

      expect(result.ok).toBe(false)
      expect(repo.getPaginatedOrders).not.toHaveBeenCalled()
    })

    it('permite la operación a un admin', async () => {
      const controller = OrderController(repo, sessionProvider({ id: 'admin-1', role: 'admin' }))

      const result = await controller.getPaginatedOrders()

      expect(result.ok).toBe(true)
      expect(repo.getPaginatedOrders).toHaveBeenCalledWith({ page: 1, pageSize: 10 })
    })
  })
})
