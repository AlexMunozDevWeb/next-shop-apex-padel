import type { Size } from '@/modules/products/domain'
import clsx from 'clsx'

interface Props {
  selectedSize?: Size
  availableSizes: Size[]
  onSizeChanged: (size: Size) => void
  hasError?: boolean
}

export const SizeSelector = ({ selectedSize, availableSizes, onSizeChanged, hasError }: Props) => {
  return (
    <fieldset className="space-y-2">
      <legend className="flex w-full items-center justify-between">
        <span className="text-on-surface text-xs font-extrabold tracking-wider uppercase">Talla</span>
        {selectedSize && <span className="text-primary-fixed text-xs font-bold">Seleccionada: {selectedSize}</span>}
      </legend>

      <div
        className={clsx('grid grid-cols-4 gap-2 rounded-xl sm:grid-cols-6', {
          'ring-danger ring-2 ring-offset-4 ring-offset-transparent': hasError,
        })}
      >
        {availableSizes.map((size) => {
          const isSelected = size === selectedSize
          return (
            <button
              key={size}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSizeChanged(size)}
              className={clsx(
                'flex h-12 items-center justify-center rounded-xl border text-xs font-extrabold transition-colors',
                isSelected
                  ? 'border-primary-fixed bg-primary-fixed text-on-primary-fixed shadow-lg'
                  : 'bg-surface-high text-on-surface hover:border-outline border-transparent'
              )}
            >
              {size}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}
