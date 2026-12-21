/**
 * URL pública del sitio. Es una variable NEXT_PUBLIC_ (se inyecta en build),
 * por eso se lee aquí y no desde `serverEnv()`.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '')

export const SITE_NAME = 'Apex Padel'

export const absoluteUrl = (path: string): string => `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`
