import type { MetadataRoute } from 'next'
import { absoluteUrl } from '@/modules/shared/lib/site'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/checkout', '/orders', '/profile', '/cart', '/auth', '/api'],
    },
    sitemap: absoluteUrl('/sitemap.xml'),
  }
}
