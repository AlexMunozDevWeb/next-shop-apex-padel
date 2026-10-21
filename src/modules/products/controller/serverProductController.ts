import { nextAuthSessionProvider } from '@/modules/user/infra'
import { productRepository } from '../infra'
import { ProductController, type iProductController } from './productController'

export const serverProductController = (): iProductController => {
  return ProductController(productRepository, nextAuthSessionProvider)
}

export type { iProductController }
