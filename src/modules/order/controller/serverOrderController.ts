import { nextAuthSessionProvider } from '@/modules/user/infra'
import { orderRepository } from '../infra'
import { OrderController, type iOrderController } from './orderController'

export const serverOrderController = (): iOrderController => {
  return OrderController(orderRepository, nextAuthSessionProvider)
}

export type { iOrderController }
