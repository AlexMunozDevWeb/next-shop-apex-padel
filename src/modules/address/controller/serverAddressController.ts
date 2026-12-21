import { nextAuthSessionProvider } from '@/modules/user/infra'
import { addressRepository } from '../infra'
import { AddressController, type iAddressController } from './addressController'

export const serverAddressController = (): iAddressController => {
  return AddressController(addressRepository, nextAuthSessionProvider)
}

export type { iAddressController }
