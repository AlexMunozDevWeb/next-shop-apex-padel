'use client'

import { useSyncExternalStore } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import clsx from 'clsx'
import { IoCartOutline, IoMenuOutline } from 'react-icons/io5'
import { useCartStore, useUIStore } from '@/modules/store'
import { Logo } from './Logo'
import { CATALOG_NAV, isActivePath } from './navigation'

export const TopMenu = () => {
  const pathname = usePathname()
  const openMenu = useUIStore((state) => state.openSideMenu)
  const isSideMenuOpen = useUIStore((state) => state.isSideMenuOpen)
  const totalItemsInCart = useCartStore((state) => state.getTotalItems())

  const loaded = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  )

  const cartLabel =
    loaded && totalItemsInCart > 0
      ? `Carrito, ${totalItemsInCart} ${totalItemsInCart === 1 ? 'artículo' : 'artículos'}`
      : 'Carrito vacío'

  return (
    <header className="glass-panel-dark fixed top-0 z-40 w-full shadow-lg">
      <nav
        aria-label="Principal"
        className="app-container flex h-16 items-center justify-between gap-4"
      >
        <Logo />

        <ul className="hidden items-center gap-1 md:flex">
          {CATALOG_NAV.map((item) => {
            const isActive = isActivePath(pathname, item.href)

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={clsx(
                    'rounded-lg px-4 py-2 text-xs font-bold tracking-wider uppercase transition-colors',
                    isActive ? 'text-primary-fixed bg-surface-container' : 'text-on-surface hover:text-primary-fixed'
                  )}
                >
                  {item.label}
                </Link>
              </li>
            )
          })}
        </ul>

        <div className="flex items-center gap-1">
          <Link
            href={totalItemsInCart === 0 && loaded ? '/empty' : '/cart'}
            className="icon-btn relative"
            aria-label={cartLabel}
          >
            <IoCartOutline
              className="h-6 w-6"
              aria-hidden="true"
            />
            {loaded && totalItemsInCart > 0 && (
              <span
                aria-hidden="true"
                className="fade-in bg-primary-fixed text-on-primary-fixed absolute top-1 right-1 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[11px] font-black shadow-md"
              >
                {totalItemsInCart > 99 ? '99+' : totalItemsInCart}
              </span>
            )}
          </Link>

          <button
            type="button"
            className="icon-btn"
            onClick={openMenu}
            aria-label="Abrir menú"
            aria-expanded={isSideMenuOpen}
            aria-controls="side-menu"
          >
            <IoMenuOutline
              className="h-6 w-6"
              aria-hidden="true"
            />
          </button>
        </div>
      </nav>
    </header>
  )
}
