export type CredentialsUser = {
  id: string
  name: string
  email: string
  emailVerified: Date | null
  password: string
  role: string
}

export interface iCredentialsRepository {
  findByEmail: (email: string) => Promise<CredentialsUser | null>
}
