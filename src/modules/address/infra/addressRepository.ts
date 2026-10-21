import { prisma } from '@/modules/shared/lib/prisma'
import { logger } from '@/modules/shared/lib/logger'
import { iAddressRepository } from './iAddressRepository'
import { Address } from '../domain'

export const addressRepository: iAddressRepository = {
  deleteUserAddress: async (userId: string) => {
    try {
      await prisma.userAddress.delete({
        where: { userId },
      })
      return { ok: 'ok' }
    } catch (error) {
      logger.withError('deleteUserAddress falló', error, { userId })

      return {
        ok: false,
        message: 'Error al eliminar la dirección',
      }
    }
  },
  getUserAddress: async (userId: string) => {
    try {
      const address = await prisma.userAddress.findUnique({
        where: { userId },
      })

      if (!address) return null

      const { countryId, address2, ...rest } = address

      return {
        ...rest,
        address2: address2 ?? undefined,
        country: countryId,
      }
    } catch (error) {
      logger.withError('getUserAddress falló', error, { userId })

      return null
    }
  },

  setUserAddress: async (address: Address, userId: string) => {
    try {
      const newAddress = await createOrReplaceAddress(address, userId)
      const { countryId, address2, ...rest } = newAddress
      return {
        ok: true,
        address: {
          ...rest,
          address2: address2 ?? undefined,
          country: countryId,
        },
      }
    } catch (error) {
      logger.withError('setUserAddress falló', error, { userId })

      return {
        ok: false,
        message: 'No se pudo guardar la dirección',
      }
    }
  },
}

const createOrReplaceAddress = async (address: Address, userId: string) => {
  const storedAddress = await prisma.userAddress.findUnique({
    where: { userId },
  })

  const addressToSave = {
    userId,
    firstName: address.firstName,
    lastName: address.lastName,
    address: address.address,
    address2: address.address2,
    countryId: address.country,
    phone: address.phone,
    postalCode: address.postalCode,
    city: address.city,
  }

  if (!storedAddress) {
    return prisma.userAddress.create({
      data: addressToSave,
    })
  }

  return prisma.userAddress.update({
    where: { userId },
    data: addressToSave,
  })
}
