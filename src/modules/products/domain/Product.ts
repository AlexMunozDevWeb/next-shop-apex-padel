export const GENDERS = ['men', 'women', 'kid', 'unisex'] as const
export type Gender = (typeof GENDERS)[number]

export const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'] as const
export type Size = (typeof SIZES)[number]

export type PaginationOptions = {
  page?: number
  take?: number
  gender?: Gender
}

export type PaginatedProductsResult = {
  currentPage: number
  totalPages: number
  products: ProductWithImages[]
}

export type ProductWithImages = {
  id: string
  title: string
  description: string
  inStock: number
  price: number
  sizes: Size[]
  slug: string
  tags: string[]
  gender: Gender
  categoryId: string
  images: string[]
}

export type ProductResult = {
  ok: boolean
  slug?: string
  product?: { id: string; slug: string }
  message?: string
}

export interface Product {
  id: string
  description: string
  images: string[]
  inStock: number
  price: number
  sizes: Size[]
  slug: string
  tags: string[]
  title: string
  gender: Gender
}

export interface CartProduct {
  id: string
  slug: string
  title: string
  price: number
  quantity: number
  size: Size
  image: string
}

export interface ProductImage {
  id: number
  url: string
  productId: string
}

export type Type = 'shirts' | 'pants' | 'hoodies' | 'hats'
