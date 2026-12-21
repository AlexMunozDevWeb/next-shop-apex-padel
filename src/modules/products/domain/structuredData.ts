import type { ProductWithImages } from './Product'

/** JSON-LD (schema.org/Product) para los resultados enriquecidos de buscadores. */
export const buildProductJsonLd = (
  product: ProductWithImages,
  { url, images, currency = 'EUR' }: { url: string; images: string[]; currency?: string }
) => ({
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: product.title,
  description: product.description,
  sku: product.id,
  image: images,
  url,
  offers: {
    '@type': 'Offer',
    url,
    priceCurrency: currency,
    price: product.price.toFixed(2),
    availability: product.inStock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
  },
})
