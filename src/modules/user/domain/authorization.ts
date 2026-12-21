export const ROLES = ['admin', 'user'] as const
export type Role = (typeof ROLES)[number]

export const isRole = (value: unknown): value is Role => (ROLES as readonly unknown[]).includes(value)

export const canManageUsers = (role: string | undefined | null): boolean => {
  return role === 'admin'
}

/**
 * Un admin no puede retirarse a sí mismo el rol: evita que la tienda se quede
 * sin ningún administrador por accidente.
 */
export const canChangeRole = (actorId: string, targetUserId: string, newRole: Role): boolean => {
  return !(actorId === targetUserId && newRole !== 'admin')
}
