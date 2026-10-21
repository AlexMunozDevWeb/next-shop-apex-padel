import { prisma } from '@/modules/shared/lib/prisma'
import { logger } from '@/modules/shared/lib/logger'
import { AppError } from '@/modules/shared/domain'
import { iCountryRepository } from './iCountryRepository'
import { GetCountryOrderBy } from '../domain'

export const countryRepository: iCountryRepository = {
  getCountries: async (query: GetCountryOrderBy) => {
    try {
      return await prisma.country.findMany({
        orderBy: { name: query.orderBy },
      })
    } catch (error) {
      logger.withError('getCountries falló', error)

      throw new AppError('INTERNAL_ERROR', 'No se pudieron obtener los países', { cause: error })
    }
  },
}
