import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import bcryptjs from 'bcryptjs'
import { z } from 'zod'
import { authConfig } from './auth.config'
// Import directo (no el barrel) para evitar un ciclo con `authRepository`.
import { credentialsRepository } from '@/modules/auth/infra/credentialsRepository'

/**
 * Instancia de Auth.js para el runtime de Node.
 *
 * Es la única que conoce el provider `credentials` y, por tanto, la base de
 * datos. El proxy (`src/proxy.ts`) usa `auth.config.ts`, que es independiente
 * del ORM.
 */
export const { signIn, signOut, auth, handlers } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      async authorize(credentials) {
        const parsedCredentials = z
          .object({ email: z.string().email(), password: z.string().min(6) })
          .safeParse(credentials)

        if (!parsedCredentials.success) return null

        const { email, password } = parsedCredentials.data

        const user = await credentialsRepository.findByEmail(email)

        if (!user) return null

        if (!bcryptjs.compareSync(password, user.password)) return null

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          emailVerified: user.emailVerified,
          role: user.role,
        }
      },
    }),
  ],
})
