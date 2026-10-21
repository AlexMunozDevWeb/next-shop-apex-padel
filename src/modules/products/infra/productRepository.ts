import { prisma } from '@/modules/shared/lib/prisma'
import { logger } from '@/modules/shared/lib/logger'
import { AppError } from '@/modules/shared/domain'
import { v2 as cloudinary } from 'cloudinary'
import type { Gender as PrismaGender, Size as PrismaSize } from '@/generated/prisma/client'
import { GENDERS, SIZES, type Gender } from '../domain'
import { iProductRepository } from './iProductRepository'
import { buildProductWithImages } from './productMapper'

cloudinary.config(process.env.CLOUDINARY_URL ?? '')

const isGender = (value: string): value is Gender => (GENDERS as readonly string[]).includes(value)

const isSize = (value: string): value is PrismaSize => (SIZES as readonly string[]).includes(value)

export const productRepository: iProductRepository = {
  createUpdateProduct: async (formData) => {
    const data = Object.fromEntries(formData)

    const id = data.id as string | undefined
    const title = data.title as string
    let slug = data.slug as string
    const description = data.description as string
    const price = Number(data.price)
    const inStock = Number(data.inStock)
    const categoryId = data.categoryId as string
    const tags = data.tags as string
    const rawGender = data.gender as string
    const rawSizes = (data.sizes as string)
      .split(',')
      .map((size) => size.trim())
      .filter(Boolean)

    slug = slug.toLowerCase().replace(/ /g, '-').trim()

    try {
      if (!isGender(rawGender)) {
        throw new AppError('VALIDATION_ERROR', `Género inválido: ${rawGender}`)
      }

      const gender = rawGender as PrismaGender
      const sizes = rawSizes.filter(isSize) as PrismaSize[]

      const prismaTx = await prisma.$transaction(async (tx) => {
        const tagsArray = tags.split(',').map((tag) => tag.trim().toLowerCase())

        const productData = {
          title,
          slug,
          description,
          price,
          inStock,
          categoryId,
          sizes: { set: sizes },
          tags: { set: tagsArray },
          gender,
        }

        const product = id
          ? await tx.product.update({ where: { id }, data: productData })
          : await tx.product.create({ data: productData })

        const files = formData.getAll('images').filter((entry): entry is File => entry instanceof File)

        if (files.length > 0) {
          const images = await uploadImages(files)

          if (images.length !== files.length) {
            throw new AppError('EXTERNAL_ERROR', 'No se pudieron cargar todas las imágenes, se deshizo el cambio')
          }

          await tx.productImage.createMany({
            data: images.map((url) => ({
              url,
              productId: product.id,
            })),
          })
        }

        return { product }
      })

      return { ok: true, product: prismaTx.product, slug }
    } catch (error) {
      logger.withError('createUpdateProduct falló', error, { id, slug })

      return {
        ok: false,
        message: error instanceof AppError ? error.message : 'No se pudo actualizar/crear el producto',
      }
    }
  },

  deleteProductImage: async (imageId, imageUrl) => {
    if (!imageUrl.startsWith('http')) {
      return { ok: false, error: 'No se pueden borrar imagenes de FS' }
    }

    const imageName = imageUrl.split('/').pop()?.split('.')[0] ?? ''

    try {
      await cloudinary.uploader.destroy(imageName)
      const deletedImage = await prisma.productImage.delete({
        where: { id: imageId },
        select: {
          product: { select: { slug: true } },
        },
      })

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

const uploadImages = async (images: File[]): Promise<string[]> => {
  const uploads = await Promise.all(
    images.map(async (image) => {
      try {
        const buffer = await image.arrayBuffer()
        const base64Image = Buffer.from(buffer).toString('base64')
        const mimeType = image.type || 'image/png'
        const result = await cloudinary.uploader.upload(`data:${mimeType};base64,${base64Image}`)

        return result.secure_url
      } catch (error) {
        logger.withError('No se pudo subir una imagen a Cloudinary', error, { name: image.name })

        return null
      }
    })
  )

  return uploads.filter((url): url is string => Boolean(url))
}
