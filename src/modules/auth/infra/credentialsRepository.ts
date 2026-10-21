import { prisma } from '@/modules/shared/lib/prisma'
import { logger } from '@/modules/shared/lib/logger'
import type { iCredentialsRepository } from './iCredentialsRepository'

export const credentialsRepository: iCredentialsRepository = {
  findByEmail: async (email) => {
    try {
      const user = await prisma.user.findUnique({
        where: { email: email.toLowerCase() },
        select: {
          id: true,
          name: true,
          email: true,
          emailVerified: true,
          password: true,
          role: true,
        },
      })

      return user
    } catch (error) {
      logger.withError('No se pudo buscar el usuario para autenticar', error)

      return null
    }
  },
}
