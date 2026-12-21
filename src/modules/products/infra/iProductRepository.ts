import type { Gender, PaginatedProductsResult, ProductInput, ProductResult, ProductWithImages } from '../domain'

export type DeleteImageResult = { ok: true; slug: string } | { ok: false; message: string }

export interface iProductRepository {
  createUpdateProduct: (input: ProductInput, images: File[]) => Promise<ProductResult>
  deleteProductImage: (imageId: number, imageUrl: string) => Promise<DeleteImageResult>
  getProductBySlug: (slug: string) => Promise<ProductWithImages | null>
  getStockBySlug: (slug: string) => Promise<number>
  getPaginatedProductWithImages: (options: {
    page: number
    take: number
    gender?: Gender
  }) => Promise<PaginatedProductsResult>
}
