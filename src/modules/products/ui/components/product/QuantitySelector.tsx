'use client'

import { IoAddOutline, IoRemoveOutline } from 'react-icons/io5'

interface Props {
  quantity: number
  onQuantityChanged: (value: number) => void
  max?: number
  label?: string
}

export const QuantitySelector = ({ quantity, onQuantityChanged, max, label = 'Cantidad' }: Props) => {
  const onValueChanged = (value: number) => {
    const next = quantity + value
    if (next < 1 || (max !== undefined && next > max)) return
    onQuantityChanged(next)
  }

  return (
    <div
      role="group"
      aria-label={label}
      className="border-surface-highest bg-surface-high inline-flex items-center rounded-xl border p-1"
    >
      <button
        type="button"
        onClick={() => onValueChanged(-1)}
        className="text-on-surface hover:bg-surface-highest flex h-10 w-10 items-center justify-center rounded-lg transition-colors active:scale-90 disabled:opacity-30"
        disabled={quantity <= 1}
        aria-label="Disminuir cantidad"
      >
        <IoRemoveOutline
          className="h-4 w-4"
          aria-hidden="true"
        />
      </button>

      <output
        aria-live="polite"
        className="w-10 text-center text-sm font-extrabold text-white"
      >
        {quantity}
      </output>

      <button
        type="button"
        onClick={() => onValueChanged(1)}
        className="text-on-surface hover:bg-surface-highest flex h-10 w-10 items-center justify-center rounded-lg transition-colors active:scale-90 disabled:opacity-30"
        disabled={max !== undefined && quantity >= max}
        aria-label="Aumentar cantidad"
      >
        <IoAddOutline
          className="h-4 w-4"
          aria-hidden="true"
        />
      </button>
    </div>
  )
}
