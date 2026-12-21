import { nextAuthSessionProvider } from '@/modules/user/infra'
import { paymentRepository, paypalGateway } from '../infra'
import { PaymentController, type iPaymentController } from './paymentController'

export const serverPaymentController = (): iPaymentController => {
  return PaymentController(paymentRepository, paypalGateway, nextAuthSessionProvider)
}

export type { iPaymentController }
