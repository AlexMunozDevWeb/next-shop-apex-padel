import Link from 'next/link'
import { titleFont } from '@/modules/config/fonts'

interface Props {
  icon: React.ReactNode
  title: string
  description?: string
  action?: { href: string; label: string }
}

/** Estado vacío reutilizable (carrito vacío, sin pedidos, 404…). */
export const EmptyState = ({ icon, title, description, action }: Props) => {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center px-4 py-16 text-center">
      <div
        aria-hidden="true"
        className="bg-surface-high text-primary-fixed flex h-20 w-20 items-center justify-center rounded-2xl"
      >
        {icon}
      </div>

      <div className="mt-6 max-w-md space-y-3">
        <h1 className={`${titleFont.className} text-2xl font-black text-white sm:text-3xl`}>{title}</h1>
        {description && <p className="text-on-surface-variant text-sm leading-relaxed">{description}</p>}

        {action && (
          <div className="pt-4">
            <Link
              href={action.href}
              className="btn-primary"
            >
              {action.label}
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
