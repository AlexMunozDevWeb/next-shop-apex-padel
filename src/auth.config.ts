import type { NextAuthConfig } from 'next-auth'
// Import directo: el proxy no necesita el resto del dominio de auth.
import { getRouteAccess } from '@/modules/auth/domain/routeAccess'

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
    /**
     * Primera barrera de acceso, en el proxy. Los controllers vuelven a
     * comprobar sesión y rol (leído de la BD) en cada operación.
     */
    authorized({ auth, request: { nextUrl } }) {
      const access = getRouteAccess(nextUrl.pathname)

      if (access === 'public') return true
      if (!auth?.user) return false // redirige a pages.signIn

      if (access === 'admin' && auth.user.role !== 'admin') {
        return Response.redirect(new URL('/', nextUrl))
      }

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
