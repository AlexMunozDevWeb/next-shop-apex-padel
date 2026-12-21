export type RouteAccess = 'public' | 'authenticated' | 'admin'

const AUTHENTICATED_PREFIXES = ['/checkout', '/orders', '/profile']
const ADMIN_PREFIXES = ['/admin']

const matches = (pathname: string, prefix: string) => pathname === prefix || pathname.startsWith(`${prefix}/`)

/** Nivel de acceso que exige una ruta de la aplicación. */
export const getRouteAccess = (pathname: string): RouteAccess => {
  if (ADMIN_PREFIXES.some((prefix) => matches(pathname, prefix))) return 'admin'
  if (AUTHENTICATED_PREFIXES.some((prefix) => matches(pathname, prefix))) return 'authenticated'
  return 'public'
}
