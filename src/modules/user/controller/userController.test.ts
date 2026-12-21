import { beforeEach, describe, expect, it, vi } from 'vitest'
import { UserController } from './userController'
import type { iUserRepository } from '../domain'
import type { SessionProvider } from '../domain'

vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))

const buildRepo = (): iUserRepository =>
  ({
    changeUserRole: vi.fn().mockResolvedValue({ ok: true }),
    getPaginatedUsers: vi.fn().mockResolvedValue({ ok: true, users: [], total: 0 }),
  }) as unknown as iUserRepository

const sessionProvider = (user: { id: string; role: string } | null): SessionProvider =>
  vi.fn(async () => (user ? { user } : null))

describe('UserController', () => {
  let repo: iUserRepository

  beforeEach(() => {
    repo = buildRepo()
  })

  describe('getPaginatedUsers', () => {
    it('rechaza a los usuarios sin sesión', async () => {
      const controller = UserController(repo, sessionProvider(null))

      const result = await controller.getPaginatedUsers({
        orderBy: 'asc',
        field: 'name',
        page: 1,
        pageSize: 10,
      })

      expect(result.ok).toBe(false)
      expect(repo.getPaginatedUsers).not.toHaveBeenCalled()
    })

    it('rechaza a los usuarios que no son admin', async () => {
      const controller = UserController(repo, sessionProvider({ id: 'user-1', role: 'user' }))

      const result = await controller.getPaginatedUsers({
        orderBy: 'asc',
        field: 'name',
        page: 1,
        pageSize: 10,
      })

      expect(result.ok).toBe(false)
      expect(repo.getPaginatedUsers).not.toHaveBeenCalled()
    })

    it('permite la operación a un admin', async () => {
      const controller = UserController(repo, sessionProvider({ id: 'admin-1', role: 'admin' }))

      const result = await controller.getPaginatedUsers({
        orderBy: 'asc',
        field: 'name',
        page: 1,
        pageSize: 10,
      })

      expect(result.ok).toBe(true)
      expect(repo.getPaginatedUsers).toHaveBeenCalled()
    })
  })

  describe('changeUserRole', () => {
    it('rechaza el cambio de rol a un usuario no admin', async () => {
      const controller = UserController(repo, sessionProvider({ id: 'user-1', role: 'user' }))

      const result = await controller.changeUserRole('user-2', 'admin')

      expect(result.ok).toBe(false)
      expect(repo.changeUserRole).not.toHaveBeenCalled()
    })

    it('permite el cambio de rol a un admin', async () => {
      const controller = UserController(repo, sessionProvider({ id: 'admin-1', role: 'admin' }))

      const result = await controller.changeUserRole('user-2', 'admin')

      expect(result.ok).toBe(true)
      expect(repo.changeUserRole).toHaveBeenCalledWith('user-2', 'admin')
    })

    it('rechaza roles desconocidos', async () => {
      const controller = UserController(repo, sessionProvider({ id: 'admin-1', role: 'admin' }))

      const result = await controller.changeUserRole('user-2', 'superadmin')

      expect(result.ok).toBe(false)
      expect(repo.changeUserRole).not.toHaveBeenCalled()
    })

    it('impide que un admin se quite el rol a sí mismo', async () => {
      const controller = UserController(repo, sessionProvider({ id: 'admin-1', role: 'admin' }))

      const result = await controller.changeUserRole('admin-1', 'user')

      expect(result.ok).toBe(false)
      expect(repo.changeUserRole).not.toHaveBeenCalled()
    })
  })
})
