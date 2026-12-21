export const revalidate = 0

import { getPaginatedProductWithImages } from '@/modules/products/controller/productActions'
import { Pagination, Title } from '@/modules/shared/ui/components'
import { ProductImage } from '@/modules/products/ui/components'
import { currencyFormat } from '@/modules/shared/ui/utils'
import Link from 'next/link'
import { GENDER_LABELS, LOW_STOCK_THRESHOLD } from '@/modules/products/domain'
import { IoAddOutline } from 'react-icons/io5'

export const metadata = { title: 'Gestión de productos' }

interface Props {
  searchParams: Promise<{
    page?: string
  }>
}

export default async function AdminProductsPage({ searchParams }: Props) {
  const { page: pageParam } = await searchParams
  const page = pageParam ? parseInt(pageParam) : 1

  const { products, totalPages } = await getPaginatedProductWithImages({ page })

  return (
    <div className="space-y-6">
      <Title
        eyebrow="Administración"
        title="Productos"
        subtitle="Gestiona el catálogo, el inventario y las tallas disponibles."
      >
        <Link
          href="/admin/product/new"
          className="btn-primary"
        >
          <IoAddOutline
            className="h-4 w-4"
            aria-hidden="true"
          />
          Nuevo producto
        </Link>
      </Title>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="data-table">
            <caption className="sr-only">Productos del catálogo</caption>
            <thead>
              <tr>
                <th scope="col">
                  <span className="sr-only">Imagen</span>
                </th>
                <th scope="col">Producto</th>
                <th scope="col">Precio</th>
                <th scope="col">Colección</th>
                <th scope="col">Stock</th>
                <th scope="col">Tallas</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>
                    <div className="bg-surface-high h-14 w-14 overflow-hidden rounded-lg">
                      <ProductImage
                        src={product.images[0]}
                        width={60}
                        height={60}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </td>
                  <td className="font-bold">
                    <Link
                      href={`/admin/product/${product.slug}`}
                      className="hover:text-primary-fixed hover:underline"
                    >
                      {product.title}
                    </Link>
                  </td>
                  <td className="font-extrabold whitespace-nowrap">{currencyFormat(product.price)}</td>
                  <td className="text-on-surface-variant">{GENDER_LABELS[product.gender]}</td>
                  <td>
                    <span
                      className={
                        product.inStock <= 0
                          ? 'badge-danger'
                          : product.inStock <= LOW_STOCK_THRESHOLD
                            ? 'badge-neutral text-warning'
                            : 'badge-success'
                      }
                    >
                      {product.inStock} uds
                    </span>
                  </td>
                  <td className="text-on-surface-variant">{product.sizes.join(', ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Pagination totalPages={totalPages} />
    </div>
  )
}
