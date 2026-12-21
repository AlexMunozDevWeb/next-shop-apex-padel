import { prisma } from '@/modules/shared/lib/prisma'
import { logger } from '@/modules/shared/lib/logger'
import type { Address, iAddressRepository } from '../domain'

type StoredAddress = Omit<Address, 'country' | 'address2'> & { countryId: string; address2: string | null }

const toAddress = ({
  countryId,
  address2,
  firstName,
  lastName,
  address,
  postalCode,
  city,
  phone,
}: StoredAddress): Address => ({
  firstName,
  lastName,
  address,
  address2: address2 ?? undefined,
  postalCode,
  city,
  phone,
  country: countryId,
})

export const addressRepository: iAddressRepository = {
  deleteUserAddress: async (userId) => {
    try {
      // deleteMany no falla si el usuario no tenía dirección guardada.
      await prisma.userAddress.deleteMany({ where: { userId } })
      return { ok: true }
    } catch (error) {
      logger.withError('deleteUserAddress falló', error, { userId })
      return { ok: false, message: 'Error al eliminar la dirección' }
    }
  },

  getUserAddress: async (userId) => {
    try {
      const address = await prisma.userAddress.findUnique({ where: { userId } })
      return address ? toAddress(address) : null
    } catch (error) {
      logger.withError('getUserAddress falló', error, { userId })
      return null
    }
  },

  setUserAddress: async (address, userId) => {
    const data = {
      firstName: address.firstName,
      lastName: address.lastName,
      address: address.address,
      address2: address.address2 ?? null,
      countryId: address.country,
      phone: address.phone,
      postalCode: address.postalCode,
      city: address.city,
    }

    try {
      const saved = await prisma.userAddress.upsert({
        where: { userId },
        create: { ...data, userId },
        update: data,
      })

      return { ok: true, address: toAddress(saved) }
    } catch (error) {
      logger.withError('setUserAddress falló', error, { userId })
      return { ok: false, message: 'No se pudo guardar la dirección' }
    }
  },
}
