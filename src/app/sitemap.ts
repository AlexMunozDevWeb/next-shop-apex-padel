import type { MetadataRoute } from 'next'
import { GENDERS } from '@/modules/products/domain'
import { serverProductController } from '@/modules/products/controller/serverProductController'
import { absoluteUrl } from '@/modules/shared/lib/site'

// Se regenera cada hora para incluir productos nuevos.
export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const slugs = await serverProductController().getProductSlugs()

  return [
    { url: absoluteUrl('/'), changeFrequency: 'daily', priority: 1 },
    ...GENDERS.map((gender) => ({
      url: absoluteUrl(`/gender/${gender}`),
      changeFrequency: 'daily' as const,
      priority: 0.8,
    })),
    ...slugs.map((slug) => ({
      url: absoluteUrl(`/product/${slug}`),
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    })),
  ]
}
