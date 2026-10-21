export type SessionUser = {
  id: string
  role: string
}

export type AppSession = {
  user: SessionUser
}

/**
 * Proveedor de sesión inyectable en los controllers.
 *
 * Permite que las reglas de autorización se prueben sin depender de NextAuth:
 * en los tests se inyecta un proveedor falso en lugar de mockear el módulo.
 */
export type SessionProvider = () => Promise<AppSession | null>
