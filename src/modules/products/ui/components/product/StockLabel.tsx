'use client'

import { useEffect, useState } from 'react'
import clsx from 'clsx'
import { getStockBySlug } from '@/modules/products/controller/productActions'
import { LOW_STOCK_THRESHOLD } from '@/modules/products/domain'

interface Props {
  slug: string
  initialStock: number
}

/** Stock en vivo: parte del valor renderizado y se refresca en el cliente. */
export const StockLabel = ({ slug, initialStock }: Props) => {
  const [stock, setStock] = useState(initialStock)

  useEffect(() => {
    let cancelled = false
    getStockBySlug(slug)
      .then((inStock) => {
        if (!cancelled) setStock(inStock)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [slug])

  const isSoldOut = stock <= 0
  const isLow = !isSoldOut && stock <= LOW_STOCK_THRESHOLD

  return (
    <p
      className="inline-flex items-center gap-2 text-xs font-semibold"
      aria-live="polite"
    >
      <span
        aria-hidden="true"
        className={clsx('h-2 w-2 rounded-full', {
          'bg-danger': isSoldOut,
          'bg-warning': isLow,
          'bg-success': !isSoldOut && !isLow,
        })}
      />
      <span
        className={clsx({
          'text-danger': isSoldOut,
          'text-warning': isLow,
          'text-on-surface-variant': !isSoldOut && !isLow,
        })}
      >
        {isSoldOut ? 'Agotado temporalmente' : isLow ? `Últimas ${stock} unidades` : 'En stock'}
      </span>
    </p>
  )
}
