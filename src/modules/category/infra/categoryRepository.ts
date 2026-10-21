import { prisma } from '@/modules/shared/lib/prisma'
import { logger } from '@/modules/shared/lib/logger'
import { AppError } from '@/modules/shared/domain'
import { iCategoryRepository } from './iCategoryRepository'
import { GetCategoryOrderBy } from '../domain'

export const categoryRepository: iCategoryRepository = {
  getCategories: async (query: GetCategoryOrderBy) => {
    try {
      return await prisma.category.findMany({
        orderBy: { name: query.orderBy },
      })
    } catch (error) {
      logger.withError('getCategories falló', error)

      throw new AppError('INTERNAL_ERROR', 'No se pudieron obtener las categorías', { cause: error })
    }
  },
}
