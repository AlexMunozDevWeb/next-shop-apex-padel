'use client'

import { useEffect, useSyncExternalStore } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { IoTrashOutline } from 'react-icons/io5'
import { useCartStore } from '@/modules/store'
import { QuantitySelector } from '@/modules/products/ui/components'
import { resolveImageUrl } from '@/modules/products/domain'
import { currencyFormat } from '@/modules/shared/ui/utils'
import { titleFont } from '@/modules/config/fonts'

export const ProductsInCart = () => {
  const productsInCart = useCartStore((state) => state.cart)
  const updateProductQuantity = useCartStore((state) => state.updateProductQuantity)
  const removeProduct = useCartStore((state) => state.removeProduct)
  const loaded = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  )
  const router = useRouter()
  const isEmpty = loaded && productsInCart.length === 0

  // Un carrito vacío no tiene nada que resumir ni pagar: se muestra el estado vacío.
  useEffect(() => {
    if (isEmpty) router.replace('/empty')
  }, [isEmpty, router])

  if (!loaded) {
    return (
      <div className="space-y-4">
        {[1, 2].map((i) => (
          <div
            key={i}
            className="bg-surface-container h-28 animate-pulse rounded-xl"
          />
        ))}
      </div>
    )
  }

  if (productsInCart.length === 0) {
    return (
      <div className="card-muted space-y-4 p-8 text-center">
        <p className="text-on-surface-variant text-sm">No tienes productos en el carrito.</p>
        <Link
          href="/"
          className="btn-primary"
        >
          Explorar productos
        </Link>
      </div>
    )
  }

  return (
    <ul className="space-y-4">
      {productsInCart.map((product) => (
        <li
          key={`${product.id}-${product.size}`}
          className="card-muted flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-center space-x-4">
            <div className="bg-surface-highest relative h-24 w-24 flex-shrink-0 overflow-hidden rounded-lg">
              <Image
                src={resolveImageUrl(product.image)}
                width={100}
                height={100}
                alt=""
                className="h-full w-full object-cover"
              />
            </div>

            <div>
              <Link
                className={`${titleFont.className} hover:text-primary-fixed line-clamp-1 text-base font-extrabold text-white transition-colors`}
                href={`/product/${product.slug}`}
              >
                {product.title}
              </Link>
              <div className="mt-1 flex items-center space-x-2">
                <span className="badge-neutral">Talla {product.size}</span>
                <span className="text-on-surface-variant text-xs font-bold">{currencyFormat(product.price)} /ud</span>
              </div>
            </div>
          </div>

          <div className="border-surface-highest flex items-center justify-between gap-4 border-t pt-3 sm:border-0 sm:pt-0">
            <QuantitySelector
              quantity={product.quantity}
              label={`Cantidad de ${product.title}, talla ${product.size}`}
              onQuantityChanged={(quantity) => updateProductQuantity(product, quantity)}
            />

            <div className="flex items-center space-x-3">
              <span className={`${titleFont.className} text-primary-fixed text-lg font-extrabold`}>
                {currencyFormat(product.price * product.quantity)}
              </span>

              <button
                type="button"
                onClick={() => removeProduct(product)}
                className="icon-btn border-surface-highest text-on-surface-variant hover:border-danger hover:bg-danger-container hover:text-danger border"
                aria-label={`Eliminar ${product.title}, talla ${product.size}`}
              >
                <IoTrashOutline
                  className="h-5 w-5"
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  )
}
