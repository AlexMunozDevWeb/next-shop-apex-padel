export const revalidate = 604800 // 7 días

import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { titleFont } from '@/modules/config/fonts'
import { ProductMobileSlideshow, ProductSlideshow } from '@/modules/products/ui/components'
import { getProductBySlug } from '@/modules/products/controller/productActions'
import { buildProductJsonLd, GENDER_LABELS, resolveImageUrl } from '@/modules/products/domain'
import { currencyFormat } from '@/modules/shared/ui/utils'
import { absoluteUrl } from '@/modules/shared/lib/site'
import { AddToCart } from '@/modules/products/ui/components/product/AddToCart'
import Link from 'next/link'

interface Props {
  params: Promise<{
    slug: string
  }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = (await params).slug
  const product = await getProductBySlug(slug)

  const image = product?.images?.[0] ? { url: resolveImageUrl(product.images[0]), alt: product.title } : undefined

  return {
    // El layout raíz añade el sufijo con el nombre de la tienda.
    title: product?.title ?? 'Producto',
    description: product?.description,
    openGraph: {
      title: product?.title,
      description: product?.description,
      images: image ? [image] : [],
    },
  }
}

export default async function ProductIdPage({ params }: Props) {
  const { slug } = await params
  const product = await getProductBySlug(slug)

  if (!product) {
    notFound()
  }

  const jsonLd = buildProductJsonLd(product, {
    url: absoluteUrl(`/product/${product.slug}`),
    images: product.images.map((image) => {
      const url = resolveImageUrl(image)
      return url.startsWith('http') ? url : absoluteUrl(url)
    }),
  })

  return (
    <div className="app-container space-y-8 pb-16">
      <script
        type="application/ld+json"
        // Se escapa '<' para que el contenido no pueda cerrar la etiqueta script.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <nav aria-label="Ruta de navegación">
        <ol className="text-on-surface-variant flex flex-wrap items-center gap-2 text-xs font-semibold">
          <li>
            <Link
              href="/"
              className="hover:text-white"
            >
              Inicio
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link
              href={`/gender/${product.gender}`}
              className="hover:text-white"
            >
              {GENDER_LABELS[product.gender]}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li
            aria-current="page"
            className="text-primary-fixed line-clamp-1"
          >
            {product.title}
          </li>
        </ol>
      </nav>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="card-muted overflow-hidden p-4">
            <ProductMobileSlideshow
              title={product.title}
              images={product.images}
              className="block md:hidden"
            />
            <ProductSlideshow
              title={product.title}
              images={product.images}
              className="hidden md:block"
            />
          </div>
        </div>

        <div className="flex flex-col gap-6 lg:col-span-5">
          <div className="space-y-3">
            <p className="eyebrow">{GENDER_LABELS[product.gender]}</p>
            <h1 className={`${titleFont.className} text-3xl font-black text-white sm:text-4xl`}>{product.title}</h1>
            <p className="flex items-baseline gap-3">
              <span className={`${titleFont.className} text-primary-fixed text-3xl font-black`}>
                {currencyFormat(product.price)}
              </span>
              <span className="text-on-surface-variant text-xs">IVA incluido</span>
            </p>
          </div>

          <AddToCart product={product} />

          <section
            aria-labelledby="product-description"
            className="card space-y-4 p-6"
          >
            <h2
              id="product-description"
              className={`${titleFont.className} text-primary-fixed text-sm font-extrabold tracking-wider uppercase`}
            >
              Descripción
            </h2>
            <p className="text-on-surface-variant text-sm leading-relaxed">{product.description}</p>

            {product.tags.length > 0 && (
              <ul
                aria-label="Etiquetas"
                className="border-surface-highest flex flex-wrap gap-2 border-t pt-4"
              >
                {product.tags.map((tag) => (
                  <li
                    key={tag}
                    className="badge-neutral"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
