import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { canManageUsers } from '@/modules/user/domain'
import type { SessionProvider } from '@/modules/user/domain'
import { logger } from '@/modules/shared/lib/logger'
import {
  findStockIssues,
  productInputSchema,
  type StockIssue,
  type Gender,
  type PaginatedProductsResult,
  type ProductResult,
  type ProductWithImages,
} from '../domain'
import type { DeleteImageResult, iProductRepository } from '../domain'

export interface iProductController {
  createUpdateProduct: (formData: FormData) => Promise<ProductResult>
  deleteProductImage: (imageId: number, imageUrl: string) => Promise<DeleteImageResult>
  getProductBySlug: (slug: string) => Promise<ProductWithImages | null>
  getStockBySlug: (slug: string) => Promise<number>
  getCartStockIssues: (items: unknown) => Promise<StockIssue[]>
  getProductSlugs: () => Promise<string[]>
  getPaginatedProductWithImages: (options: {
    page?: number
    take?: number
    gender?: Gender
  }) => Promise<PaginatedProductsResult>
}

const stockRequestsSchema = z
  .array(z.object({ productId: z.string().min(1), quantity: z.number().int().min(1) }))
  .max(100)

const describeValidationError = (error: z.ZodError): string => {
  const issue = error.issues[0]

  if (!issue) return 'Los datos del producto no son válidos'

  const field = issue.path.join('.') || 'formulario'

  return `${field}: ${issue.message}`
}

/**
 * Controller de productos.
 *
 * Las operaciones de escritura exigen rol `admin`; la sesión se recibe por
 * inyección (`SessionProvider`) para poder verificar los guards de forma
 * aislada.
 */
export const ProductController = (repo: iProductRepository, getSession: SessionProvider): iProductController => ({
  createUpdateProduct: async (formData) => {
    const session = await getSession()

    if (!canManageUsers(session?.user.role)) {
      return { ok: false, message: 'Debe de estar autenticado como admin' }
    }

    const data = Object.fromEntries(formData)
    const productParsed = productInputSchema.safeParse(data)

    if (!productParsed.success) {
      logger.warn('createUpdateProduct: payload inválido', {
        issues: productParsed.error.issues,
      })

      return { ok: false, message: describeValidationError(productParsed.error) }
    }

    const images = formData.getAll('images').filter((entry): entry is File => entry instanceof File && entry.size > 0)
    const result = await repo.createUpdateProduct(productParsed.data, images)

    if (result.ok && result.slug) {
      revalidatePath('/admin/products')
      revalidatePath(`/admin/product/${result.slug}`)
      revalidatePath(`/product/${result.slug}`)
    }

    return result
  },

  deleteProductImage: async (imageId, imageUrl) => {
    const session = await getSession()

    if (!canManageUsers(session?.user.role)) {
      return { ok: false, message: 'Debe de estar autenticado como admin' }
    }

    const result = await repo.deleteProductImage(imageId, imageUrl)

    if (result.ok) {
      revalidatePath('/admin/products')
      revalidatePath(`/admin/product/${result.slug}`)
      revalidatePath(`/product/${result.slug}`)
    }

    return result
  },

  getProductBySlug: (slug) => repo.getProductBySlug(slug),

  getStockBySlug: (slug) => repo.getStockBySlug(slug),

  getCartStockIssues: async (items) => {
    const parsed = stockRequestsSchema.safeParse(items)
    if (!parsed.success || parsed.data.length === 0) return []

    const stocks = await repo.getStockByIds([...new Set(parsed.data.map((item) => item.productId))])
    return findStockIssues(parsed.data, stocks)
  },

  getProductSlugs: () => repo.getProductSlugs(),

  getPaginatedProductWithImages: ({ page = 1, take = 12, gender }) => {
    if (isNaN(Number(page))) page = 1
    if (page < 1) page = 1
    return repo.getPaginatedProductWithImages({ page, take, gender })
  },
})
