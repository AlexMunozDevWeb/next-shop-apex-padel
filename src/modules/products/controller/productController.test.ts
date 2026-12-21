import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ProductController } from './productController'
import type { iProductRepository } from '../domain'
import type { SessionProvider } from '@/modules/user/domain'

vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))

vi.mock('@/modules/shared/lib/logger', () => ({
  logger: {
    debug: vi.fn(),
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
    withError: vi.fn(),
  },
}))

const buildRepo = (): iProductRepository =>
  ({
    createUpdateProduct: vi.fn().mockResolvedValue({ ok: true, slug: 'raqueta-pro' }),
    deleteProductImage: vi.fn().mockResolvedValue({ ok: true, slug: 'raqueta-pro' }),
    getProductBySlug: vi.fn().mockResolvedValue(null),
    getStockBySlug: vi.fn().mockResolvedValue(0),
    getStockByIds: vi.fn().mockResolvedValue([{ id: 'p1', title: 'Pala', inStock: 1 }]),
    getProductSlugs: vi.fn().mockResolvedValue([]),
    getPaginatedProductWithImages: vi.fn().mockResolvedValue({
      currentPage: 1,
      totalPages: 1,
      products: [],
    }),
  }) as unknown as iProductRepository

const sessionProvider = (user: { id: string; role: string } | null): SessionProvider =>
  vi.fn(async () => (user ? { user } : null))

const buildFormData = (): FormData => {
  const formData = new FormData()

  formData.set('title', 'Raqueta Pro')
  formData.set('slug', 'raqueta-pro')
  formData.set('description', 'Raqueta de pádel de alta competition')
  formData.set('price', '199.99')
  formData.set('inStock', '10')
  formData.set('categoryId', '11111111-1111-4111-8111-111111111111')
  formData.set('sizes', 'M,L')
  formData.set('tags', 'raqueta')
  formData.set('gender', 'men')

  return formData
}

describe('ProductController', () => {
  let repo: iProductRepository

  beforeEach(() => {
    repo = buildRepo()
  })

  describe('createUpdateProduct', () => {
    it('exige rol admin', async () => {
      const controller = ProductController(repo, sessionProvider({ id: 'user-1', role: 'user' }))

      const result = await controller.createUpdateProduct(buildFormData())

      expect(result.ok).toBe(false)
      expect(repo.createUpdateProduct).not.toHaveBeenCalled()
    })

    it('devuelve el error de validación cuando el payload es inválido', async () => {
      const controller = ProductController(repo, sessionProvider({ id: 'admin-1', role: 'admin' }))
      const formData = buildFormData()
      formData.set('gender', 'no-existe')

      const result = await controller.createUpdateProduct(formData)

      expect(result.ok).toBe(false)
      expect(result.message).toContain('gender')
      expect(repo.createUpdateProduct).not.toHaveBeenCalled()
    })

    it('delega en el repositorio cuando la sesión es admin y el payload es válido', async () => {
      const controller = ProductController(repo, sessionProvider({ id: 'admin-1', role: 'admin' }))
      const formData = buildFormData()

      const result = await controller.createUpdateProduct(formData)

      expect(result.ok).toBe(true)
      expect(repo.createUpdateProduct).toHaveBeenCalledWith(
        expect.objectContaining({ slug: 'raqueta-pro', price: 199.99, sizes: ['M', 'L'], tags: ['raqueta'] }),
        []
      )
    })

    it('rechaza tallas desconocidas en lugar de descartarlas', async () => {
      const controller = ProductController(repo, sessionProvider({ id: 'admin-1', role: 'admin' }))
      const formData = buildFormData()
      formData.set('sizes', 'M,ENORME')

      const result = await controller.createUpdateProduct(formData)

      expect(result.ok).toBe(false)
      expect(repo.createUpdateProduct).not.toHaveBeenCalled()
    })
  })

  describe('deleteProductImage', () => {
    it('exige rol admin', async () => {
      const controller = ProductController(repo, sessionProvider({ id: 'user-1', role: 'user' }))

      const result = await controller.deleteProductImage(1, 'https://res.cloudinary.com/demo/a.png')

      expect(result.ok).toBe(false)
      expect(repo.deleteProductImage).not.toHaveBeenCalled()
    })

    it('permite el borrado a un admin', async () => {
      const controller = ProductController(repo, sessionProvider({ id: 'admin-1', role: 'admin' }))

      const result = await controller.deleteProductImage(1, 'https://res.cloudinary.com/demo/a.png')

      expect(result.ok).toBe(true)
      expect(repo.deleteProductImage).toHaveBeenCalled()
    })
  })

  describe('getCartStockIssues', () => {
    it('ignora entradas no válidas sin consultar el repositorio', async () => {
      const controller = ProductController(repo, sessionProvider(null))

      expect(await controller.getCartStockIssues([{ productId: 'p1', quantity: -1 }])).toEqual([])
      expect(repo.getStockByIds).not.toHaveBeenCalled()
    })

    it('devuelve las líneas sin stock suficiente', async () => {
      const controller = ProductController(repo, sessionProvider(null))

      const issues = await controller.getCartStockIssues([{ productId: 'p1', quantity: 2 }])

      expect(issues).toEqual([{ productId: 'p1', title: 'Pala', requested: 2, available: 1 }])
    })
  })
})
