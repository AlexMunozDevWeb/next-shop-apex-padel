/** Enlaces del catálogo compartidos por la cabecera y el menú lateral. */
export const CATALOG_NAV = [
  { href: '/gender/men', label: 'Hombre' },
  { href: '/gender/women', label: 'Mujer' },
  { href: '/gender/kid', label: 'Junior' },
  { href: '/gender/unisex', label: 'Unisex' },
] as const

export const isActivePath = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`)
