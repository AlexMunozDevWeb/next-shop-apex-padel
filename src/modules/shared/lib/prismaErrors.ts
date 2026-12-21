/**
 * Detecta la violación de una restricción única (código P2002 de Prisma) sin
 * acoplar el resto del código a las clases de error del ORM.
 */
export const isUniqueConstraintError = (error: unknown): boolean =>
  typeof error === 'object' && error !== null && 'code' in error && (error as { code: unknown }).code === 'P2002'
