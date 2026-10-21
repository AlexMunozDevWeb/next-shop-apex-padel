import type { Gender as PrismaGender, Size as PrismaSize } from '@/generated/prisma/client'

export type ProductImageDto = {
  id: number
  url: string
  productId: string
}

export type ProductDto = {
  id: string
  title: string
  description: string
  inStock: number
  price: number
  sizes: PrismaSize[]
  slug: string
  tags: string[]
  gender: PrismaGender
  categoryId: string
}

export type ProductWithImagesDto = ProductDto & {
  ProductImage: ProductImageDto[]
}
