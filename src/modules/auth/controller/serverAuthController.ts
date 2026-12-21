import { parseRegisterInput, type AuthResult, type LoginFormResult, type RegisterResult } from '../domain'
import type { iAuthRepository } from '../domain'
import { authRepository } from '../infra'

export interface iAuthController {
  login: (email: string, password: string) => Promise<AuthResult>
  authenticate: (prevState: string | undefined, formData: FormData) => Promise<LoginFormResult>
  logout: () => Promise<void>
  registerUser: (name: string, email: string, password: string) => Promise<RegisterResult>
}

export const AuthController = (repo: iAuthRepository): iAuthController => ({
  login: (email, password) => repo.login(email, password),
  authenticate: (prevState, formData) => repo.authenticate(prevState, formData),
  logout: () => repo.logout(),
  registerUser: async (name, email, password) => {
    const parsed = parseRegisterInput({ name, email, password })
    if (!parsed.ok) return parsed

    return repo.registerUser(parsed.data.name, parsed.data.email, parsed.data.password)
  },
})

export const serverAuthController = (): iAuthController => {
  return AuthController(authRepository)
}
