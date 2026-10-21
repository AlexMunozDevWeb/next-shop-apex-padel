'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { logger } from '@/modules/shared/lib/logger'
import { titleFont } from '@/modules/config/fonts'

interface Props {
  error: Error & { digest?: string }
  reset: () => void
}

export default function GlobalError({ error, reset }: Props) {
  useEffect(() => {
    logger.withError('Error no controlado en la aplicación', error, { digest: error.digest })
  }, [error])

  return (
    <div className="app-container flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
      <span className="bg-primary-fixed text-on-primary-fixed inline-block rounded-full px-3 py-1 text-[10px] font-extrabold tracking-widest uppercase">
        Error inesperado
      </span>

      <h1 className={`${titleFont.className} text-2xl font-black text-white sm:text-3xl`}>Algo ha ido mal</h1>

      <p className="text-on-surface-variant max-w-md text-sm">
        No hemos podido cargar esta sección. Puedes reintentar o volver al inicio.
      </p>

      {error.digest && <code className="text-on-surface-variant/70 text-xs">Referencia: {error.digest}</code>}

      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          onClick={() => reset()}
          className="bg-primary-fixed text-on-primary-fixed rounded-lg px-4 py-2 text-xs font-extrabold uppercase"
        >
          Reintentar
        </button>

        <Link
          href="/"
          className="border-surface-highest text-on-surface hover:border-primary-fixed rounded-lg border px-4 py-2 text-xs font-extrabold uppercase"
        >
          Volver al inicio
        </Link>
      </div>
    </div>
  )
}
