'use client'

import { useSyncExternalStore } from 'react'
import { useShallow } from 'zustand/shallow'
import { useCartStore } from '@/modules/store'
import { currencyFormat } from '@/modules/shared/ui/utils'

export const OrderSummary = () => {
  const loaded = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  )

  const { itemsInCart, subTotal, tax, total } = useCartStore(useShallow((state) => state.getSummaryInformation()))

  if (!loaded) return <div className="bg-surface-container h-28 animate-pulse rounded-xl" />

  return (
    <dl className="space-y-3.5 text-sm">
      <div className="text-on-surface-variant flex justify-between">
        <dt>
          Subtotal ({itemsInCart} {itemsInCart === 1 ? 'artículo' : 'artículos'})
        </dt>
        <dd className="font-semibold text-white">{currencyFormat(subTotal)}</dd>
      </div>

      <div className="text-on-surface-variant flex justify-between">
        <dt>Envío</dt>
        <dd className="text-primary-fixed font-extrabold uppercase">Gratis</dd>
      </div>

      <div className="text-on-surface-variant flex justify-between">
        <dt>IVA</dt>
        <dd className="font-semibold text-white">{currencyFormat(tax)}</dd>
      </div>

      <div className="border-surface-highest flex items-end justify-between border-t pt-4">
        <dt className="eyebrow">Total</dt>
        <dd className="text-on-surface text-2xl font-black">{currencyFormat(total)}</dd>
      </div>
    </dl>
  )
}
