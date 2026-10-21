/* eslint-disable no-restricted-syntax -- única fuente de verdad de la ruta de imágenes estáticas */
const PUBLIC_PRODUCTS_PATH = '/products'

export const PLACEHOLDER_IMAGE = '/imgs/placeholder.jpg'

export const isAbsoluteUrl = (value: string): boolean => /^https?:\/\//i.test(value)

/**
 * Normaliza la referencia de una imagen de producto.
 *
 * En `ProductImage.url` conviven dos formatos:
 * - nombre de archivo estático servido desde `public/products` (datos de seed)
 * - URL absoluta de Cloudinary (imágenes subidas por el administrador)
 *
 * Esta función es la única fuente de verdad para resolver esa diferencia.
 */
export const resolveImageUrl = (src?: string | null): string => {
  if (!src) return PLACEHOLDER_IMAGE
  if (isAbsoluteUrl(src)) return src
  if (src.startsWith('/')) return src

  return `${PUBLIC_PRODUCTS_PATH}/${src}`
}
