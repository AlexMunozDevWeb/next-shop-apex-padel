'use server'

import type { Gender } from '@/modules/products/domain'
import { serverProductController } from './serverProductController'

export const createUpdateProduct = async (formData: FormData) => {
  return serverProductController().createUpdateProduct(formData)
}

export const deleteProductImage = async (imageId: number, imageUrl: string) => {
  return serverProductController().deleteProductImage(imageId, imageUrl)
}

export const getProductBySlug = async (slug: string) => {
  return serverProductController().getProductBySlug(slug)
}

export const getStockBySlug = async (slug: string) => {
  return serverProductController().getStockBySlug(slug)
}

export const getCartStockIssues = async (items: { productId: string; quantity: number }[]) => {
  return serverProductController().getCartStockIssues(items)
}

export const getPaginatedProductWithImages = async ({
  page,
  take,
  gender,
}: {
  page?: number
  take?: number
  gender?: Gender
}) => {
  return serverProductController().getPaginatedProductWithImages({ page, take, gender })
}
