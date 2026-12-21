import { auth } from '@/auth'
import { prisma } from '@/modules/shared/lib/prisma'
import { logger } from '@/modules/shared/lib/logger'
import type { SessionProvider } from '../domain'

/**
 * Adaptador que expone la sesión de NextAuth como un `SessionProvider`.
 *
 * El rol se lee de la base de datos en lugar del JWT: así un cambio de rol (o
 * un usuario eliminado) se aplica de inmediato en los guards, sin esperar a que
 * el usuario vuelva a iniciar sesión.
 */
export const nextAuthSessionProvider: SessionProvider = async () => {
  const session = await auth()
  const id = session?.user?.id

  if (!id) return null

  try {
    const user = await prisma.user.findUnique({ where: { id }, select: { id: true, role: true } })

    return user ? { user: { id: user.id, role: user.role } } : null
  } catch (error) {
    logger.withError('No se pudo cargar el rol del usuario de la sesión', error, { userId: id })
    return null
  }
}
