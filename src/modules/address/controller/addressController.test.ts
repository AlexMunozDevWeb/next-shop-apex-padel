import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AddressController } from './addressController'
import type { Address, iAddressRepository } from '../domain'
import type { SessionProvider } from '@/modules/user/domain'

const address: Address = {
  firstName: 'Ada',
  lastName: 'Lovelace',
  address: 'Calle 1',
  postalCode: '28001',
  city: 'Madrid',
  country: 'ES',
  phone: '+34 600 000 000',
}

const sessionProvider = (user: { id: string; role: string } | null): SessionProvider =>
  vi.fn(async () => (user ? { user } : null))

describe('AddressController', () => {
  let repo: iAddressRepository

  beforeEach(() => {
    repo = {
      getUserAddress: vi.fn().mockResolvedValue(address),
      deleteUserAddress: vi.fn().mockResolvedValue({ ok: true }),
      setUserAddress: vi.fn().mockResolvedValue({ ok: true, address }),
    }
  })

  it('rechaza guardar sin sesión', async () => {
    const result = await AddressController(repo, sessionProvider(null)).setUserAddress(address)

    expect(result.ok).toBe(false)
    expect(repo.setUserAddress).not.toHaveBeenCalled()
  })

  it('rechaza borrar sin sesión', async () => {
    const result = await AddressController(repo, sessionProvider(null)).deleteUserAddress()

    expect(result.ok).toBe(false)
    expect(repo.deleteUserAddress).not.toHaveBeenCalled()
  })

  it('no devuelve dirección sin sesión', async () => {
    expect(await AddressController(repo, sessionProvider(null)).getUserAddress()).toBeNull()
    expect(repo.getUserAddress).not.toHaveBeenCalled()
  })

  it('guarda siempre para el usuario de la sesión', async () => {
    await AddressController(repo, sessionProvider({ id: 'user-1', role: 'user' })).setUserAddress(address)

    expect(repo.setUserAddress).toHaveBeenCalledWith(address, 'user-1')
  })

  it('borra siempre la dirección del usuario de la sesión', async () => {
    await AddressController(repo, sessionProvider({ id: 'user-1', role: 'user' })).deleteUserAddress()

    expect(repo.deleteUserAddress).toHaveBeenCalledWith('user-1')
  })

  it('rechaza una dirección incompleta', async () => {
    const result = await AddressController(repo, sessionProvider({ id: 'user-1', role: 'user' })).setUserAddress({
      ...address,
      city: '',
    })

    expect(result.ok).toBe(false)
    expect(repo.setUserAddress).not.toHaveBeenCalled()
  })
})
