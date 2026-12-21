import { prisma } from '@/modules/shared/lib/prisma'
import { logger } from '@/modules/shared/lib/logger'
import { isUniqueConstraintError } from '@/modules/shared/lib/prismaErrors'
import { AppError, toErrorResult } from '@/modules/shared/domain'
import type { iProductRepository } from '../domain'
import { buildProductWithImages } from './productMapper'
import { destroyImages, uploadImages } from './cloudinaryImages'

export const productRepository: iProductRepository = {
  createUpdateProduct: async (input, images) => {
    const { id, ...data } = input

    // Las subidas externas van fuera de la transacción para no mantenerla
    // abierta durante llamadas de red.
    const uploaded = images.length > 0 ? await uploadImages(images) : []

    if (!uploaded) {
      return { ok: false, message: 'No se pudieron cargar todas las imágenes, no se guardó el producto' }
    }

    try {
      const productData = { ...data, sizes: { set: data.sizes }, tags: { set: data.tags } }

      const product = await prisma.$transaction(async (tx) => {
        const saved = id
          ? await tx.product.update({ where: { id }, data: productData })
          : await tx.product.create({ data: productData })

        if (uploaded.length > 0) {
          await tx.productImage.createMany({
            data: uploaded.map((url) => ({ url, productId: saved.id })),
          })
        }

        return saved
      })

      return { ok: true, product: { id: product.id, slug: product.slug }, slug: product.slug }
    } catch (error) {
      await destroyImages(uploaded)

      if (isUniqueConstraintError(error)) {
        logger.warn('createUpdateProduct: slug duplicado', { id, slug: data.slug })
        return { ok: false, message: `Ya existe un producto con el slug "${data.slug}"` }
      }

      logger.withError('createUpdateProduct falló', error, { id, slug: data.slug })
      return toErrorResult(error, 'No se pudo actualizar/crear el producto')
    }
  },

  deleteProductImage: async (imageId, imageUrl) => {
    if (!imageUrl.startsWith('http')) {
      return { ok: false, message: 'No se pueden borrar imágenes estáticas del proyecto' }
    }

    try {
      // Primero la base de datos: si falla, la imagen sigue existiendo en ambos sitios.
      const deletedImage = await prisma.productImage.delete({
        where: { id: imageId },
        select: { url: true, product: { select: { slug: true } } },
      })

      await destroyImages([deletedImage.url])

      return { ok: true, slug: deletedImage.product.slug }
    } catch (error) {
      logger.withError('deleteProductImage falló', error, { imageId })
      return { ok: false, message: 'No se pudo eliminar la imagen' }
    }
  },

  getProductBySlug: async (slug) => {
    try {
      const product = await prisma.product.findFirst({
        include: {
          ProductImage: { select: { id: true, url: true, productId: true } },
        },
        where: { slug },
      })

      if (!product) return null

      return buildProductWithImages(product)
    } catch (error) {
      logger.withError('getProductBySlug falló', error, { slug })

      throw new AppError('INTERNAL_ERROR', 'Error al obtener producto por slug', { cause: error })
    }
  },

  getStockBySlug: async (slug) => {
    try {
      const stock = await prisma.product.findFirst({
        select: { inStock: true },
        where: { slug },
      })

      return stock?.inStock ?? 0
    } catch (error) {
      logger.withError('getStockBySlug falló', error, { slug })

      throw new AppError('INTERNAL_ERROR', 'Error al obtener el stock del producto', { cause: error })
    }
  },

  getStockByIds: async (ids) => {
    try {
      return await prisma.product.findMany({
        where: { id: { in: ids } },
        select: { id: true, title: true, inStock: true },
      })
    } catch (error) {
      logger.withError('getStockByIds falló', error, { ids })
      throw new AppError('INTERNAL_ERROR', 'Error al obtener el stock de los productos', { cause: error })
    }
  },

  getProductSlugs: async () => {
    try {
      const products = await prisma.product.findMany({ select: { slug: true } })
      return products.map((product) => product.slug)
    } catch (error) {
      logger.withError('getProductSlugs falló', error)
      return []
    }
  },

  getPaginatedProductWithImages: async ({ page, take, gender }) => {
    try {
      const products = await prisma.product.findMany({
        take,
        skip: (page - 1) * take,
        include: {
          ProductImage: { take: 2, select: { url: true } },
        },
        where: { gender },
      })

      const totalCount = await prisma.product.count({ where: { gender } })
      const totalPages = Math.ceil(totalCount / take)

      return {
        currentPage: page,
        totalPages,
        products: products.map(({ ProductImage, ...product }) => ({
          ...buildProductWithImages({ ...product, ProductImage }),
        })),
      }
    } catch (error) {
      logger.withError('getPaginatedProductWithImages falló', error, { page, take, gender })

      throw new AppError('INTERNAL_ERROR', 'Error al obtener el catálogo de productos', { cause: error })
    }
  },
}
