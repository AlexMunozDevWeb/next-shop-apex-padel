import { prisma } from '@/modules/shared/lib/prisma'
import { logger } from '@/modules/shared/lib/logger'
import { AppError, toErrorResult } from '@/modules/shared/domain'
import { calculateOrderTotals, countItemsInOrder } from '../domain'
import { iOrderRepository } from './iOrderRepository'

export const orderRepository: iOrderRepository = {
  placeOrder: async (userId, productIds, address) => {
    try {
      const products = await prisma.product.findMany({
        where: { id: { in: productIds.map((p) => p.productId) } },
      })

      // Lanza AppError(NOT_FOUND) si alguna línea apunta a un producto inexistente.
      const itemsInOrder = countItemsInOrder(productIds)
      const { subTotal, tax, total } = calculateOrderTotals(productIds, products)

      const prismaTx = await prisma.$transaction(async (tx) => {
        const updatedProductsPromises = products.map((product) => {
          const productQuantity = productIds
            .filter((p) => p.productId === product.id)
            .reduce((acc, item) => item.quantity + acc, 0)

          if (productQuantity === 0) {
            throw new AppError('VALIDATION_ERROR', `${product.id} no tiene cantidad definida`)
          }

          return tx.product.update({
            where: { id: product.id },
            data: { inStock: { decrement: productQuantity } },
          })
        })

        const updatedProducts = await Promise.all(updatedProductsPromises)

        updatedProducts.forEach((product) => {
          if (product.inStock < 0) {
            throw new AppError('CONFLICT', `${product.title} no tiene inventario suficiente`)
          }
        })

        const order = await tx.order.create({
          data: {
            userId,
            itemsInOrder,
            subTotal,
            tax,
            total,
            OrderItem: {
              createMany: {
                data: productIds.map((p) => ({
                  quantity: p.quantity,
                  size: p.size,
                  productId: p.productId,
                  price: products.find((product) => product.id === p.productId)?.price ?? 0,
                })),
              },
            },
          },
        })

        const orderAddress = await tx.orderAddress.create({
          data: {
            firstName: address.firstName,
            lastName: address.lastName,
            address: address.address,
            address2: address.address2,
            postalCode: address.postalCode,
            city: address.city,
            phone: address.phone,
            countryId: address.country,
            orderId: order.id,
          },
        })

        return { order, orderAddress, updatedProducts }
      })

      return { ok: true, order: { id: prismaTx.order.id } }
    } catch (error) {
      logger.withError('placeOrder falló', error, { userId })

      return toErrorResult(error, 'Ocurrió un error inesperado al crear el pedido')
    }
  },

  getOrderById: async (id, scope) => {
    try {
      const order = await prisma.order.findFirst({
        where: {
          id,
          ...(scope?.userId ? { userId: scope.userId } : {}),
        },
        include: {
          OrderAddress: true,
          OrderItem: {
            select: {
              price: true,
              quantity: true,
              size: true,
              product: {
                select: {
                  title: true,
                  slug: true,
                  ProductImage: { select: { url: true }, take: 1 },
                },
              },
            },
          },
        },
      })

      if (!order) {
        logger.warn('No se encontró el pedido solicitado', { id, scopedUserId: scope?.userId })

        return { ok: false, message: 'No existe el pedido.' }
      }

      return { ok: true, order }
    } catch (error) {
      logger.withError('getOrderById falló', error, { id })

      return { ok: false, message: 'No se pudo obtener el pedido.' }
    }
  },

  getOrdersByUser: async (userId) => {
    try {
      const orders = await prisma.order.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        include: {
          OrderAddress: { select: { firstName: true, lastName: true } },
        },
      })

      return { ok: true, orders }
    } catch (error) {
      logger.withError('getOrdersByUser falló', error, { userId })

      return { ok: false, message: 'No se pudieron obtener los pedidos.' }
    }
  },

  getPaginatedOrders: async ({ page, pageSize }) => {
    try {
      const [orders, total] = await Promise.all([
        prisma.order.findMany({
          orderBy: { createdAt: 'desc' },
          skip: (page - 1) * pageSize,
          take: pageSize,
          include: {
            OrderAddress: { select: { firstName: true, lastName: true } },
          },
        }),
        prisma.order.count(),
      ])

      return { ok: true, orders, totalPages: Math.ceil(total / pageSize) }
    } catch (error) {
      logger.withError('getPaginatedOrders falló', error, { page, pageSize })

      return { ok: false, message: 'No se pudieron obtener los pedidos.' }
    }
  },
}
