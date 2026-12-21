import type { SessionProvider } from '@/modules/user/domain'
import {
  parseAddress,
  type Address,
  type AddressResult,
  type iAddressRepository,
  type SetAddressResult,
} from '../domain'

export interface iAddressController {
  getUserAddress: () => Promise<Address | null>
  deleteUserAddress: () => Promise<AddressResult>
  setUserAddress: (address: unknown) => Promise<SetAddressResult>
}

/**
 * Controller de direcciones.
 *
 * El usuario siempre se obtiene de la sesión: el cliente no puede indicar a qué
 * usuario pertenece la dirección que guarda o borra.
 */
export const AddressController = (repo: iAddressRepository, getSession: SessionProvider): iAddressController => ({
  getUserAddress: async () => {
    const session = await getSession()
    if (!session?.user) return null

    return repo.getUserAddress(session.user.id)
  },

  deleteUserAddress: async () => {
    const session = await getSession()
    if (!session?.user) return { ok: false, message: 'Debe de estar autenticado' }

    return repo.deleteUserAddress(session.user.id)
  },

  setUserAddress: async (input) => {
    const session = await getSession()
    if (!session?.user) return { ok: false, message: 'Debe de estar autenticado' }

    const parsed = parseAddress(input)
    if (!parsed.ok) return parsed

    return repo.setUserAddress(parsed.address, session.user.id)
  },
})
