import Link from 'next/link'
import { titleFont } from '@/modules/config/fonts'
import { Logo } from './Logo'

const CATALOG_LINKS = [
  { href: '/gender/men', label: 'Colección Hombre' },
  { href: '/gender/women', label: 'Colección Mujer' },
  { href: '/gender/kid', label: 'Colección Junior' },
  { href: '/gender/unisex', label: 'Colección Unisex' },
]

const ACCOUNT_LINKS = [
  { href: '/profile', label: 'Mi cuenta' },
  { href: '/orders', label: 'Mis pedidos' },
  { href: '/cart', label: 'Carrito' },
]

const FooterColumn = ({ title, links }: { title: string; links: { href: string; label: string }[] }) => (
  <nav aria-label={title}>
    <h2 className={`${titleFont.className} text-primary-fixed text-xs font-bold tracking-widest uppercase`}>{title}</h2>
    <ul className="mt-3 space-y-1">
      {links.map((link) => (
        <li key={link.href}>
          <Link
            href={link.href}
            className="text-on-surface-variant hover:text-primary-fixed inline-block py-1 text-sm transition-colors"
          >
            {link.label}
          </Link>
        </li>
      ))}
    </ul>
  </nav>
)

export const Footer = () => {
  return (
    <footer className="border-surface-highest bg-surface-lowest w-full border-t">
      <div className="app-container py-12">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Logo />
            <p className="text-on-surface-variant mt-4 max-w-sm text-sm leading-relaxed">
              Equipamiento técnico de pádel de alto rendimiento: palas, calzado y textil para jugadores de todos los
              niveles.
            </p>
          </div>

          <FooterColumn
            title="Catálogo"
            links={CATALOG_LINKS}
          />
          <FooterColumn
            title="Tu cuenta"
            links={ACCOUNT_LINKS}
          />
        </div>

        <div className="border-surface-highest text-on-surface-variant mt-12 flex flex-col items-center justify-between gap-3 border-t pt-6 text-xs sm:flex-row">
          <p>© {new Date().getFullYear()} Apex Padel. Todos los derechos reservados.</p>
          <p>Pago seguro con PayPal</p>
        </div>
      </div>
    </footer>
  )
}
