'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { GENDER_LABELS, LOW_STOCK_THRESHOLD, Product, resolveImageUrl } from '@/modules/products/domain'
import { currencyFormat } from '@/modules/shared/ui/utils'
import { titleFont } from '@/modules/config/fonts'

interface Props {
  product: Product
}

const PLACEHOLDER = 'placeholder.jpg'

export const ProductGridItem = ({ product }: Props) => {
  const firstImage = product.images[0] ?? PLACEHOLDER
  const secondImage = product.images[1]
  const [displayImage, setDisplayImage] = useState(firstImage)

  const isSoldOut = product.inStock <= 0
  const isLowStock = !isSoldOut && product.inStock <= LOW_STOCK_THRESHOLD

  return (
    // Toda la tarjeta es un único enlace: un solo destino de foco y de clic.
    <Link
      href={`/product/${product.slug}`}
      className="fade-in group border-surface-highest/60 bg-surface-container hover:border-primary-fixed/50 flex h-full flex-col overflow-hidden rounded-xl border shadow-md transition-all duration-300 hover:shadow-xl"
      onMouseEnter={() => secondImage && setDisplayImage(secondImage)}
      onMouseLeave={() => setDisplayImage(firstImage)}
    >
      <div className="bg-surface-low relative flex aspect-3/4 w-full items-center justify-center overflow-hidden p-4">
        {(isSoldOut || isLowStock) && (
          <span className={`absolute top-3 left-3 z-10 ${isSoldOut ? 'badge-danger' : 'badge-neutral'}`}>
            {isSoldOut ? 'Agotado' : 'Últimas unidades'}
          </span>
        )}

        <Image
          src={resolveImageUrl(displayImage)}
          alt=""
          className="h-full w-full object-contain object-center transition-transform duration-500 group-hover:scale-105"
          width={500}
          height={500}
          sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
        />
      </div>

      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
        <div>
          <p className="eyebrow">{GENDER_LABELS[product.gender]}</p>
          <h3
            className={`${titleFont.className} text-on-surface group-hover:text-primary-fixed mt-1 line-clamp-2 text-sm font-bold transition-colors`}
          >
            {product.title}
          </h3>
        </div>

        <p className={`${titleFont.className} text-primary-fixed text-lg font-extrabold`}>
          {currencyFormat(product.price)}
        </p>
      </div>
    </Link>
  )
}
