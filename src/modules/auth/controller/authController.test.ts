import { describe, expect, it, vi } from 'vitest'
import type { iAuthRepository } from '../infra/iAuthRepository'

// El controller importa el repositorio real (NextAuth + Prisma); se sustituye el barrel.
vi.mock('../infra', () => ({ authRepository: {} }))

const { AuthController } = await import('./serverAuthController')

const buildRepo = (): iAuthRepository => ({
  login: vi.fn(),
  authenticate: vi.fn(),
  logout: vi.fn(),
  registerUser: vi
    .fn()
    .mockResolvedValue({ ok: true, user: { id: 'u1', name: 'Ada', email: 'ada@x.com' }, message: 'ok' }),
})

describe('AuthController.registerUser', () => {
  it('rechaza un email no válido', async () => {
    const repo = buildRepo()
    const result = await AuthController(repo).registerUser('Ada', 'no-es-email', 'secreto123')

    expect(result.ok).toBe(false)
    expect(repo.registerUser).not.toHaveBeenCalled()
  })

  it('rechaza una contraseña demasiado corta', async () => {
    const repo = buildRepo()
    const result = await AuthController(repo).registerUser('Ada', 'ada@x.com', '123')

    expect(result.ok).toBe(false)
    expect(repo.registerUser).not.toHaveBeenCalled()
  })

  it('normaliza el email antes de registrar', async () => {
    const repo = buildRepo()
    await AuthController(repo).registerUser('  Ada ', ' ADA@X.com ', 'secreto123')

    expect(repo.registerUser).toHaveBeenCalledWith('Ada', 'ada@x.com', 'secreto123')
  })
})
