import type { IconType } from 'react-icons'
import { titleFont } from '@/modules/config/fonts'
import { Logo } from '@/modules/shared/ui/components'

interface Benefit {
  icon: IconType
  title: string
  description: string
}

interface Props {
  title: string
  subtitle: string
  headline: string
  intro: string
  benefits: Benefit[]
  children: React.ReactNode
  footer?: React.ReactNode
}

/** Plantilla de las pantallas de acceso: panel de marca + formulario. */
export const AuthShell = ({ title, subtitle, headline, intro, benefits, children, footer }: Props) => {
  return (
    <div className="text-on-surface grid min-h-dvh w-full lg:grid-cols-2">
      <aside className="border-surface-highest bg-surface-lowest relative hidden flex-col justify-between overflow-hidden border-r p-12 lg:flex">
        <div
          aria-hidden="true"
          className="bg-primary-fixed/10 pointer-events-none absolute -top-20 -left-20 h-96 w-96 rounded-full blur-3xl"
        />

        <Logo
          size="lg"
          tagline="Pádel de alto rendimiento"
          className="relative z-10"
        />

        <div className="relative z-10 my-auto max-w-lg space-y-6">
          <p
            className={`${titleFont.className} text-4xl leading-tight font-black tracking-tight text-white xl:text-5xl`}
          >
            {headline}
          </p>
          <p className="text-on-surface-variant text-base leading-relaxed">{intro}</p>

          <ul className="space-y-3 pt-2">
            {benefits.map(({ icon: Icon, title: benefitTitle, description }) => (
              <li
                key={benefitTitle}
                className="card-muted flex items-center gap-3 p-4"
              >
                <span
                  aria-hidden="true"
                  className="bg-primary-fixed/10 text-primary-fixed flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg"
                >
                  <Icon className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-sm font-bold text-white">{benefitTitle}</span>
                  <span className="text-on-surface-variant text-xs">{description}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-on-surface-variant/70 relative z-10 text-xs">
          © {new Date().getFullYear()} Apex Padel. Todos los derechos reservados.
        </p>
      </aside>

      <main className="flex flex-col items-center justify-center px-4 py-12 sm:px-12">
        <div className="w-full max-w-md space-y-8">
          <div className="flex justify-center lg:hidden">
            <Logo size="lg" />
          </div>

          <header className="space-y-2 text-center lg:text-left">
            <h1 className={`${titleFont.className} text-2xl font-black tracking-tight text-white lg:text-3xl`}>
              {title}
            </h1>
            <p className="text-on-surface-variant text-sm">{subtitle}</p>
          </header>

          <div className="card-muted p-6 shadow-2xl sm:p-8">{children}</div>

          {footer}
        </div>
      </main>
    </div>
  )
}
