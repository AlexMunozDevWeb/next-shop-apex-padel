import { getProductBySlug } from '@/modules/products/controller/productActions'
import { Title } from '@/modules/shared/ui/components'
import { redirect } from 'next/navigation'
import { ProductForm } from '../../../../../modules/products/ui/components/product/ProductForm'
import { serverCategoryController } from '@/modules/category/controller/serverCategoryController'

interface Props {
  params: Promise<{ slug: string }>
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params

  const { getCategories } = serverCategoryController()

  const [product, categories] = await Promise.all([getProductBySlug(slug), getCategories({ orderBy: 'asc' })])

  if (!product && slug !== 'new') {
    redirect('/admin/products')
  }

  const title = slug === 'new' ? 'Nuevo producto' : 'Editar producto'

  return (
    <div className="space-y-6">
      <Title
        eyebrow="Administración"
        title={title}
      />

      <ProductForm
        product={product ?? {}}
        categories={categories}
      />
    </div>
  )
}
