import type { Gender as PrismaGender, Size as PrismaSize } from '@/generated/prisma/client'
import type { Gender, Product, ProductWithImages, Size } from '../domain'
import type { ProductDto, ProductWithImagesDto } from './dto'

/**
 * Mapea los enums del ORM a los tipos propios del dominio.
 *
 * El dominio no conoce Prisma: los enums se traducen en la frontera de
 * infraestructura para que `products/domain` siga siendo agnóstico al ORM.
 */
const toSize = (size: PrismaSize): Size => size as Size
const toGender = (gender: PrismaGender): Gender => gender as Gender

export const buildProduct = (dto: ProductDto): Product => ({
  id: dto.id,
  title: dto.title,
  description: dto.description,
  inStock: dto.inStock,
  price: dto.price,
  sizes: dto.sizes.map(toSize),
  slug: dto.slug,
  tags: dto.tags,
  gender: toGender(dto.gender),
  images: [],
})

export type ProductWithImagesSource = Omit<ProductWithImagesDto, 'ProductImage'> & {
  ProductImage: { url: string }[]
}

export const buildProductWithImages = (dto: ProductWithImagesSource): ProductWithImages => ({
  ...buildProduct(dto),
  categoryId: dto.categoryId,
  images: dto.ProductImage.map((image) => image.url),
})
