'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession } from 'next-auth/react'
import clsx from 'clsx'
import {
  IoCloseOutline,
  IoLogInOutline,
  IoLogOutOutline,
  IoPeopleOutline,
  IoPersonOutline,
  IoShirtOutline,
  IoTicketOutline,
} from 'react-icons/io5'

import { useUIStore } from '@/modules/store'
import { logout } from '@/modules/auth/controller/authActions'
import { Logo } from './Logo'
import { CATALOG_NAV, isActivePath } from './navigation'

const linkClass = (isActive: boolean) =>
  clsx(
    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors',
    isActive
      ? 'bg-surface-container text-primary-fixed'
      : 'text-on-surface hover:bg-surface-container hover:text-primary-fixed'
  )

export const Sidebar = () => {
  const pathname = usePathname()
  const isSideMenuOpen = useUIStore((state) => state.isSideMenuOpen)
  const closeMenu = useUIStore((state) => state.closeSideMenu)
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  const { data: session } = useSession()
  const isAuthenticated = !!session?.user
  const isAdmin = session?.user.role === 'admin'

  // Panel modal: foco al abrir, Escape para cerrar y sin scroll del fondo.
  useEffect(() => {
    if (!isSideMenuOpen) return

    closeButtonRef.current?.focus()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeMenu()
    }
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isSideMenuOpen, closeMenu])

  return (
    <>
      {isSideMenuOpen && (
        <div
          aria-hidden="true"
          onClick={closeMenu}
          className="fade-in fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
        />
      )}

      <aside
        id="side-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menú"
        aria-hidden={!isSideMenuOpen}
        inert={!isSideMenuOpen}
        className={clsx(
          'border-surface-highest bg-surface-lowest text-on-surface fixed top-0 right-0 z-50 flex h-dvh w-full max-w-sm flex-col justify-between overflow-y-auto border-l p-6 shadow-2xl transition-transform duration-300 ease-in-out',
          { 'translate-x-full': !isSideMenuOpen }
        )}
      >
        <div>
          <div className="border-surface-highest flex items-center justify-between border-b pb-5">
            <Logo
              size="sm"
              onClick={closeMenu}
            />

            <button
              ref={closeButtonRef}
              type="button"
              onClick={closeMenu}
              className="icon-btn border-surface-highest text-on-surface-variant border hover:text-white"
              aria-label="Cerrar menú"
            >
              <IoCloseOutline
                className="h-6 w-6"
                aria-hidden="true"
              />
            </button>
          </div>

          <nav
            aria-label="Menú lateral"
            className="mt-8 space-y-6"
          >
            <div>
              <p className="eyebrow px-3">Catálogo</p>
              <ul className="mt-2 space-y-1">
                {CATALOG_NAV.map((item) => {
                  const isActive = isActivePath(pathname, item.href)
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={closeMenu}
                        aria-current={isActive ? 'page' : undefined}
                        className={clsx(linkClass(isActive), 'text-base font-extrabold')}
                      >
                        {item.label}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>

            <div className="border-surface-highest border-t pt-4">
              <p className="eyebrow px-3">Tu cuenta</p>
              <ul className="mt-2 space-y-1">
                {isAuthenticated ? (
                  <>
                    <li>
                      <Link
                        href="/profile"
                        onClick={closeMenu}
                        className={linkClass(isActivePath(pathname, '/profile'))}
                      >
                        <IoPersonOutline
                          className="h-5 w-5"
                          aria-hidden="true"
                        />
                        Mi cuenta
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/orders"
                        onClick={closeMenu}
                        className={linkClass(isActivePath(pathname, '/orders'))}
                      >
                        <IoTicketOutline
                          className="h-5 w-5"
                          aria-hidden="true"
                        />
                        Mis pedidos
                      </Link>
                    </li>
                    <li>
                      <button
                        type="button"
                        className="text-danger hover:bg-danger-container flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors"
                        onClick={() => {
                          closeMenu()
                          logout()
                        }}
                      >
                        <IoLogOutOutline
                          className="h-5 w-5"
                          aria-hidden="true"
                        />
                        Cerrar sesión
                      </button>
                    </li>
                  </>
                ) : (
                  <li>
                    <Link
                      href="/auth/login"
                      onClick={closeMenu}
                      className="btn-primary w-full justify-start"
                    >
                      <IoLogInOutline
                        className="h-5 w-5"
                        aria-hidden="true"
                      />
                      Iniciar sesión
                    </Link>
                  </li>
                )}
              </ul>
            </div>

            {isAdmin && (
              <div className="border-surface-highest border-t pt-4">
                <p className="eyebrow text-primary-fixed px-3">Administración</p>
                <ul className="mt-2 space-y-1">
                  {[
                    { href: '/admin/products', label: 'Productos', Icon: IoShirtOutline },
                    { href: '/admin/orders', label: 'Pedidos', Icon: IoTicketOutline },
                    { href: '/admin/users', label: 'Usuarios', Icon: IoPeopleOutline },
                  ].map(({ href, label, Icon }) => (
                    <li key={href}>
                      <Link
                        href={href}
                        onClick={closeMenu}
                        className={linkClass(isActivePath(pathname, href))}
                      >
                        <Icon
                          className="h-5 w-5"
                          aria-hidden="true"
                        />
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </nav>
        </div>

        <p className="border-surface-highest text-on-surface-variant mt-8 border-t pt-4 text-center text-xs">
          Apex Padel Store
        </p>
      </aside>
    </>
  )
}
