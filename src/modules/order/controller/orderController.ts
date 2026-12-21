import { parseAddress } from '@/modules/address/domain'
import { canManageUsers } from '@/modules/user/domain'
import type { SessionProvider } from '@/modules/user/domain'
import type { iOrderRepository } from '../domain'
import {
  DEFAULT_ORDERS_PAGE_SIZE,
  normalizePage,
  parseOrderItems,
  type OrderDetailResult,
  type OrderListResult,
  type OrderResult,
} from '../domain'

export interface iOrderController {
  placeOrder: (productIds: unknown, address: unknown) => Promise<OrderResult>
  getOrderById: (id: string) => Promise<OrderDetailResult>
  getOrdersByUser: () => Promise<OrderListResult>
  getPaginatedOrders: (page?: number) => Promise<OrderListResult>
}

/**
 * Controller de pedidos.
 *
 * La sesión se recibe por inyección (`SessionProvider`) para que las reglas de
 * autorización sean verificables de forma aislada, sin depender de NextAuth.
 */
export const OrderController = (repo: iOrderRepository, getSession: SessionProvider): iOrderController => ({
  placeOrder: async (productIds, address) => {
    const session = await getSession()
    const userId = session?.user.id

    if (!userId) {
      return { ok: false, message: 'No hay sesión de usuario' }
    }

    // Los datos llegan de una server action: se validan antes de tocar el stock.
    const items = parseOrderItems(productIds)
    if (!items.ok) return items

    const parsedAddress = parseAddress(address)
    if (!parsedAddress.ok) return parsedAddress

    return repo.placeOrder(userId, items.items, parsedAddress.address)
  },

  getOrderById: async (id) => {
    const session = await getSession()

    if (!session?.user) {
      return { ok: false, message: 'Debe de estar autenticado' }
    }

    // La pertenencia del pedido se filtra en la consulta: un usuario no-admin
    // nunca llega a leer un pedido ajeno, ni siquiera en la capa de datos.
    const isAdmin = canManageUsers(session.user.role)

    return repo.getOrderById(id, isAdmin ? undefined : { userId: session.user.id })
  },

  getOrdersByUser: async () => {
    const session = await getSession()

    if (!session?.user) {
      return { ok: false, message: 'Debe de estar autenticado' }
    }

    return repo.getOrdersByUser(session.user.id)
  },

  getPaginatedOrders: async (page) => {
    const session = await getSession()

    if (!canManageUsers(session?.user.role)) {
      return { ok: false, message: 'Debe de estar autenticado como admin' }
    }

    return repo.getPaginatedOrders({ page: normalizePage(page), pageSize: DEFAULT_ORDERS_PAGE_SIZE })
  },
})
