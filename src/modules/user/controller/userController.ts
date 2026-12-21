import { revalidatePath } from 'next/cache'
import { canChangeRole, canManageUsers, isRole } from '../domain'
import type { GetUsersQuery, SessionProvider, User } from '../domain'
import type { iUserRepository } from '../domain'

export type ChangeUserResult = { ok: false; message: string } | { ok: true }
export type PaginatedUsersResult = { ok: false; message: string } | { ok: true; users: User[]; total: number }

export interface iUserController {
  changeUserRole: (userId: string, role: string) => Promise<ChangeUserResult>
  getPaginatedUsers: (query: GetUsersQuery) => Promise<PaginatedUsersResult>
}

/**
 * Controller de usuarios.
 *
 * La sesión se recibe por inyección (`SessionProvider`) para que las reglas de
 * autorización sean verificables de forma aislada, sin depender de NextAuth.
 */
export const UserController = (repo: iUserRepository, getSession: SessionProvider): iUserController => ({
  changeUserRole: async (userId, role) => {
    const session = await getSession()

    if (!session || !canManageUsers(session.user.role)) {
      return {
        ok: false,
        message: 'Debe de estar autenticado como admin',
      }
    }

    if (!isRole(role)) {
      return { ok: false, message: 'Rol no válido' }
    }

    if (!canChangeRole(session.user.id, userId, role)) {
      return { ok: false, message: 'No puedes quitarte el rol de administrador a ti mismo' }
    }

    const result = await repo.changeUserRole(userId, role)

    if (result.ok) {
      revalidatePath('/admin/users')
    }

    return result
  },

  getPaginatedUsers: async (query) => {
    const session = await getSession()

    if (!canManageUsers(session?.user.role)) {
      return {
        ok: false,
        message: 'Debe de ser un usuario administrador',
      }
    }

    return repo.getPaginatedUsers(query)
  },
})
