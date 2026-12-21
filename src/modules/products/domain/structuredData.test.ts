import { describe, expect, it } from 'vitest'
import { buildProductJsonLd } from './structuredData'
import type { ProductWithImages } from './Product'

const product: ProductWithImages = {
  id: 'p1',
  title: 'Pala Pro',
  description: 'Pala de carbono',
  inStock: 0,
  price: 199.9,
  sizes: [],
  slug: 'pala-pro',
  tags: [],
  gender: 'unisex',
  categoryId: 'c1',
  images: [],
}

describe('buildProductJsonLd', () => {
  it('genera una oferta con precio y disponibilidad', () => {
    const jsonLd = buildProductJsonLd(product, { url: 'https://x.com/product/pala-pro', images: [] })

    expect(jsonLd['@type']).toBe('Product')
    expect(jsonLd.offers.price).toBe('199.90')
    expect(jsonLd.offers.availability).toBe('https://schema.org/OutOfStock')
  })
})
