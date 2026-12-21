import Link from 'next/link'
import clsx from 'clsx'
import { titleFont } from '@/modules/config/fonts'

interface Props {
  size?: 'sm' | 'md' | 'lg'
  tagline?: string
  onClick?: () => void
  className?: string
}

const SIZES = {
  sm: { mark: 'h-7 w-7 rounded-md text-sm', word: 'text-base' },
  md: { mark: 'h-8 w-8 rounded-lg text-lg', word: 'text-lg' },
  lg: { mark: 'h-12 w-12 rounded-xl text-2xl', word: 'text-2xl' },
}

/** Logotipo único de la marca: se usa en cabecera, menú, footer y auth. */
export const Logo = ({ size = 'md', tagline, onClick, className }: Props) => {
  const styles = SIZES[size]

  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label="Apex Padel, ir al inicio"
      className={clsx('group inline-flex items-center gap-2.5', className)}
    >
      <span
        aria-hidden="true"
        className={clsx(
          titleFont.className,
          styles.mark,
          'bg-primary-fixed text-on-primary-fixed flex items-center justify-center font-black tracking-tighter transition-transform group-hover:scale-105'
        )}
      >
        A
      </span>
      <span className="flex flex-col">
        <span className={clsx(titleFont.className, styles.word, 'font-extrabold tracking-tight text-white')}>
          APEX<span className="text-primary-fixed">PADEL</span>
        </span>
        {tagline && <span className="eyebrow">{tagline}</span>}
      </span>
    </Link>
  )
}
