import { auth } from '@/auth'
import type { SessionProvider } from '../domain'

/**
 * Adaptador que expone la sesión de NextAuth como un `SessionProvider`.
 *
 * Vive en infraestructura porque es el único punto del proyecto que conoce
 * NextAuth; los controllers solo dependen del puerto `SessionProvider`.
 */
export const nextAuthSessionProvider: SessionProvider = async () => {
  const session = await auth()

  if (!session?.user) return null

  const { id, role } = session.user

  if (!id) return null

  return { user: { id, role: role ?? 'user' } }
}
