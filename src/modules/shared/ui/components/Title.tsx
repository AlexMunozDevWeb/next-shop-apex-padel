import clsx from 'clsx'
import { titleFont } from '@/modules/config/fonts'

interface Props {
  title: string
  subtitle?: string
  eyebrow?: string
  className?: string
  children?: React.ReactNode
}

/** Cabecera de página: título, subtítulo opcional y acciones a la derecha. */
export const Title = ({ title, subtitle, eyebrow, className, children }: Props) => {
  return (
    <header
      className={clsx(
        'border-surface-highest/50 mt-4 mb-6 flex flex-col gap-4 border-b pb-5 sm:flex-row sm:items-end sm:justify-between',
        className
      )}
    >
      <div className="space-y-1.5">
        {eyebrow && <p className="eyebrow text-primary-fixed">{eyebrow}</p>}
        <h1 className={`${titleFont.className} text-3xl font-black tracking-tight text-white sm:text-4xl`}>{title}</h1>
        {subtitle && <p className="text-on-surface-variant max-w-2xl text-sm">{subtitle}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-3">{children}</div>}
    </header>
  )
}
