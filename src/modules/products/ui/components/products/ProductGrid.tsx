import { Product } from '@/modules/products/domain'
import { ProductGridItem } from './ProductGridItem'

interface Props {
  products: Product[]
}

export const ProductGrid = ({ products }: Props) => {
  if (products.length === 0) {
    return (
      <p className="card-muted text-on-surface-variant p-10 text-center text-sm">
        Todavía no hay productos en esta sección.
      </p>
    )
  }

  return (
    <ul className="mb-10 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
      {products.map((product) => (
        <li key={product.slug}>
          <ProductGridItem product={product} />
        </li>
      ))}
    </ul>
  )
}
