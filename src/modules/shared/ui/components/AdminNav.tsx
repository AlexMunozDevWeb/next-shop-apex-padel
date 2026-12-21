'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import clsx from 'clsx'
import { isActivePath } from './navigation'

const ADMIN_LINKS = [
  { href: '/admin/products', label: 'Productos' },
  { href: '/admin/orders', label: 'Pedidos' },
  { href: '/admin/users', label: 'Usuarios' },
]

/** Pestañas de navegación entre las secciones de administración. */
export const AdminNav = () => {
  const pathname = usePathname()

  return (
    <nav aria-label="Administración">
      <ul className="border-surface-highest no-scrollbar flex gap-1 overflow-x-auto border-b">
        {ADMIN_LINKS.map((link) => {
          // La edición de un producto (/admin/product/…) cuenta como "Productos".
          const isActive =
            isActivePath(pathname, link.href) ||
            (link.href === '/admin/products' && pathname.startsWith('/admin/product/'))
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={isActive ? 'page' : undefined}
                className={clsx(
                  '-mb-px inline-flex min-h-11 items-center border-b-2 px-4 text-sm font-bold transition-colors',
                  isActive
                    ? 'border-primary-fixed text-primary-fixed'
                    : 'text-on-surface-variant border-transparent hover:text-white'
                )}
              >
                {link.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
