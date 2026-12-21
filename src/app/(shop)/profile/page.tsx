import Link from 'next/link'
import { redirect } from 'next/navigation'
import {
  IoLocationOutline,
  IoMailOutline,
  IoPersonOutline,
  IoShieldCheckmarkOutline,
  IoTicketOutline,
} from 'react-icons/io5'
import { auth } from '@/auth'
import { titleFont } from '@/modules/config/fonts'
import { Title } from '@/modules/shared/ui/components'

export const metadata = { title: 'Mi cuenta' }

const ROLE_LABELS: Record<string, string> = { admin: 'Administrador', user: 'Cliente' }

export default async function ProfilePage() {
  const session = await auth()

  if (!session?.user) {
    redirect('/auth/login')
  }

  const { name, email, role } = session.user
  const initial = name?.trim().charAt(0).toUpperCase() || 'U'

  return (
    <div className="app-container space-y-8 pb-16">
      <Title
        title="Mi cuenta"
        subtitle="Consulta los datos de tu cuenta y accede a tus pedidos."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section
          aria-label="Resumen de la cuenta"
          className="card flex flex-col items-center p-8 text-center lg:col-span-4"
        >
          <span
            aria-hidden="true"
            className={`${titleFont.className} bg-primary-fixed text-on-primary-fixed flex h-24 w-24 items-center justify-center rounded-full text-4xl font-black shadow-lg`}
          >
            {initial}
          </span>
          <h2 className={`${titleFont.className} mt-4 text-xl font-extrabold text-white`}>{name}</h2>
          <p className="text-on-surface-variant text-sm break-all">{email}</p>
          <span className="badge-brand mt-4">
            <IoShieldCheckmarkOutline
              className="h-3.5 w-3.5"
              aria-hidden="true"
            />
            {ROLE_LABELS[role] ?? role}
          </span>
        </section>

        <div className="space-y-6 lg:col-span-8">
          <section
            aria-labelledby="account-data"
            className="card space-y-4 p-6"
          >
            <h2
              id="account-data"
              className={`${titleFont.className} border-surface-highest border-b pb-3 text-base font-extrabold text-white`}
            >
              Datos de la cuenta
            </h2>

            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[
                { icon: IoPersonOutline, label: 'Nombre', value: name },
                { icon: IoMailOutline, label: 'Email', value: email },
              ].map(({ icon: Icon, label, value }) => (
                <div
                  key={label}
                  className="bg-surface-high flex items-center gap-3 rounded-xl p-4"
                >
                  <Icon
                    className="text-primary-fixed h-5 w-5 flex-shrink-0"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <dt className="eyebrow">{label}</dt>
                    <dd className="truncate text-sm font-bold text-white">{value}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </section>

          <section
            aria-labelledby="quick-links"
            className="card space-y-4 p-6"
          >
            <h2
              id="quick-links"
              className={`${titleFont.className} border-surface-highest border-b pb-3 text-base font-extrabold text-white`}
            >
              Accesos rápidos
            </h2>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/orders"
                className="btn-primary"
              >
                <IoTicketOutline
                  className="h-4 w-4"
                  aria-hidden="true"
                />
                Mis pedidos
              </Link>
              <Link
                href="/checkout/address"
                className="btn-outline"
              >
                <IoLocationOutline
                  className="h-4 w-4"
                  aria-hidden="true"
                />
                Dirección de envío
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
