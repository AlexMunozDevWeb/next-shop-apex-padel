import { nextAuthSessionProvider } from '@/modules/user/infra'
import { userRepository } from '../infra'
import { UserController, type iUserController } from './userController'

export const serverUserController = (): iUserController => {
  return UserController(userRepository, nextAuthSessionProvider)
}

export type { iUserController }
