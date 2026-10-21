import { DefaultSession } from 'next-auth'
// El import es obligatorio: sin él TypeScript no resuelve la augmentation de
// 'next-auth/jwt' y la marca como "Invalid module name in augmentation".
import type { JWT } from 'next-auth/jwt'

export type AuthJwt = JWT

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      name: string
      email: string
      emailVerified: Date | null
      role: string
      image?: string | null
    } & DefaultSession['user']
  }

  interface User {
    id: string
    name: string
    email: string
    emailVerified: Date | null
    role: string
    image?: string | null
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    data: {
      id: string
      name: string
      email: string
      emailVerified: Date | null
      role: string
      image?: string | null
    }
  }
}
