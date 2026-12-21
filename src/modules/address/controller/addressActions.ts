'use server'

import type { Address } from '../domain'
import { serverAddressController } from './serverAddressController'

export const setUserAddressAction = async (address: Address) => {
  return serverAddressController().setUserAddress(address)
}

export const deleteUserAddressAction = async () => {
  return serverAddressController().deleteUserAddress()
}
