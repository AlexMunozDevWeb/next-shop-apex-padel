import type { NextAuthConfig } from 'next-auth'

/**
 * Configuración de Auth.js compartida entre el proxy y la aplicación.
 *
 * Este archivo NO debe importar Prisma ni ninguna dependencia de Node: el
 * proxy (`src/proxy.ts`) lo carga en cada request. El provider que sí necesita
 * base de datos vive en `src/auth.ts`.
 */
export const authConfig: NextAuthConfig = {
  pages: {
    signIn: '/auth/login',
    newUser: '/auth/new-account',
  },
  session: {
    strategy: 'jwt',
  },
  providers: [],
  callbacks: {
    authorized() {
      return true
    },
    jwt({ token, user }) {
      if (user) {
        token.data = user
      }

      return token
    },
    session({ session, token }) {
      session.user = token.data
      return session
    },
  },
}
