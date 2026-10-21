import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { canManageUsers } from '@/modules/user/domain'
import type { SessionProvider } from '@/modules/user/domain'
import { logger } from '@/modules/shared/lib/logger'
import {
  GENDERS,
  type Gender,
  type PaginatedProductsResult,
  type ProductResult,
  type ProductWithImages,
} from '../domain'
import type { iProductRepository } from '../infra'

const productSchema = z.object({
  id: z.string().uuid().optional().nullable(),
  title: z.string().min(3).max(255),
  slug: z.string().min(3).max(255),
  description: z.string(),
  price: z.coerce
    .number()
    .min(0)
    .transform((val) => Number(val.toFixed(2))),
  inStock: z.coerce
    .number()
    .min(0)
    .transform((val) => Number(val.toFixed(0))),
  categoryId: z.string().uuid(),
  sizes: z.coerce.string().transform((val) => val.split(',')),
  tags: z.string(),
  gender: z.enum(GENDERS),
})

export interface iProductController {
  createUpdateProduct: (formData: FormData) => Promise<ProductResult>
  deleteProductImage: (imageId: number, imageUrl: string) => Promise<{ ok: boolean; message?: string; error?: string }>
  getProductBySlug: (slug: string) => Promise<ProductWithImages | null>
  getStockBySlug: (slug: string) => Promise<number>
  getPaginatedProductWithImages: (options: {
    page?: number
    take?: number
    gender?: Gender
  }) => Promise<PaginatedProductsResult>
}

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
    const productParsed = productSchema.safeParse(data)

    if (!productParsed.success) {
      logger.warn('createUpdateProduct: payload inválido', {
        issues: productParsed.error.issues,
      })

      return { ok: false, message: describeValidationError(productParsed.error) }
    }

    const result = await repo.createUpdateProduct(formData)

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

    if (result.ok && result.slug) {
      revalidatePath('/admin/products')
      revalidatePath(`/admin/product/${result.slug}`)
      revalidatePath(`/product/${result.slug}`)
    }

    return result
  },

  getProductBySlug: (slug) => repo.getProductBySlug(slug),

  getStockBySlug: (slug) => repo.getStockBySlug(slug),

  getPaginatedProductWithImages: ({ page = 1, take = 12, gender }) => {
    if (isNaN(Number(page))) page = 1
    if (page < 1) page = 1
    return repo.getPaginatedProductWithImages({ page, take, gender })
  },
})
