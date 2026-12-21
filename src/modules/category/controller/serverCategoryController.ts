import { categoryRepository } from '../infra'
import { CategoryController, type iCategoryController } from './categoryController'

export const serverCategoryController = (): iCategoryController => {
  return CategoryController(categoryRepository)
}

export type { iCategoryController }
