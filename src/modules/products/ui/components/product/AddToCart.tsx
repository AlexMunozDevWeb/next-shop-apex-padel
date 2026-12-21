'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { IoAlertCircleOutline, IoBagHandleOutline, IoCheckmarkCircleOutline } from 'react-icons/io5'
import { QuantitySelector } from './QuantitySelector'
import { SizeSelector } from './SizeSelector'
import { StockLabel } from './StockLabel'
import type { CartProduct, Product, Size } from '@/modules/products/domain'
import { useCartStore } from '@/modules/store'

interface Props {
  product: Product
}

export const AddToCart = ({ product }: Props) => {
  const router = useRouter()
  const addProductToCart = useCartStore((state) => state.addProductToCart)
  const [size, setSize] = useState<Size | undefined>()
  const [quantity, setQuantity] = useState<number>(1)
  const [showSizeError, setShowSizeError] = useState(false)
  const [addedSuccess, setAddedSuccess] = useState(false)

  const isSoldOut = product.inStock <= 0
  const maxQuantity = Math.max(1, product.inStock)

  useEffect(() => {
    if (!addedSuccess) return
    const timeout = setTimeout(() => setAddedSuccess(false), 2500)
    return () => clearTimeout(timeout)
  }, [addedSuccess])

  const addToCart = (): boolean => {
    if (!size) {
      setShowSizeError(true)
      return false
    }

    const cartProduct: CartProduct = {
      id: product.id,
      slug: product.slug,
      title: product.title,
      price: product.price,
      quantity,
      size,
      image: product.images[0],
    }

    addProductToCart(cartProduct)
    setShowSizeError(false)
    return true
  }

  const handleAddToCart = () => {
    if (addToCart()) {
      setAddedSuccess(true)
      setQuantity(1)
    }
  }

  // "Comprar ahora" añade y lleva directamente al carrito.
  const handleBuyNow = () => {
    if (addToCart()) router.push('/cart')
  }

  if (isSoldOut) {
    return (
      <div className="space-y-4">
        <StockLabel
          slug={product.slug}
          initialStock={product.inStock}
        />
        <button
          type="button"
          disabled
          className="btn-disabled h-14 w-full"
        >
          Producto agotado
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <SizeSelector
        selectedSize={size}
        availableSizes={product.sizes}
        hasError={showSizeError && !size}
        onSizeChanged={(newSize) => {
          setSize(newSize)
          setShowSizeError(false)
        }}
      />

      {showSizeError && !size && (
        <p
          role="alert"
          className="alert-danger"
        >
          <IoAlertCircleOutline
            className="h-4 w-4 flex-shrink-0"
            aria-hidden="true"
          />
          Selecciona una talla antes de añadir al carrito.
        </p>
      )}

      <div className="flex flex-wrap items-center gap-4">
        <QuantitySelector
          quantity={quantity}
          max={maxQuantity}
          onQuantityChanged={setQuantity}
        />
        <StockLabel
          slug={product.slug}
          initialStock={product.inStock}
        />
      </div>

      <div className="flex flex-col gap-3 pt-2">
        <button
          type="button"
          onClick={handleAddToCart}
          className={
            addedSuccess ? 'btn-outline border-primary-fixed text-primary-fixed h-14 w-full' : 'btn-primary h-14 w-full'
          }
        >
          {addedSuccess ? (
            <IoCheckmarkCircleOutline
              className="h-5 w-5"
              aria-hidden="true"
            />
          ) : (
            <IoBagHandleOutline
              className="h-5 w-5"
              aria-hidden="true"
            />
          )}
          <span>{addedSuccess ? 'Añadido al carrito' : 'Añadir al carrito'}</span>
        </button>

        <button
          type="button"
          onClick={handleBuyNow}
          className="btn-secondary h-14 w-full"
        >
          Comprar ahora
        </button>

        <p
          aria-live="polite"
          className="sr-only"
        >
          {addedSuccess ? `${product.title} añadido al carrito` : ''}
        </p>
      </div>
    </div>
  )
}
