import { z } from 'zod'
import { SIZES, type Size } from '@/modules/products/domain'
import { AppError } from '@/modules/shared/domain'

/** Máximo de unidades de una misma línea de pedido. */
export const MAX_QUANTITY_PER_LINE = 99

const orderItemsSchema = z
  .array(
    z.object({
      productId: z.string().min(1),
      quantity: z.number().int().min(1).max(MAX_QUANTITY_PER_LINE),
      size: z.enum(SIZES),
    })
  )
  .min(1, 'El pedido no tiene productos')

/**
 * Valida las líneas de un pedido recibidas del cliente.
 *
 * Rechaza cantidades no enteras, nulas o negativas (que harían aumentar el
 * stock) y tallas desconocidas.
 */
export const parseOrderItems = (
  input: unknown
): { ok: true; items: ProductToOrder[] } | { ok: false; message: string } => {
  const parsed = orderItemsSchema.safeParse(input)

  if (!parsed.success) {
    const issue = parsed.error.issues[0]
    return { ok: false, message: `Pedido no válido: ${issue?.message ?? 'datos incorrectos'}` }
  }

  return { ok: true, items: parsed.data }
}

export type ProductToOrder = {
  productId: string
  quantity: number
  size: Size
}

export type OrderTotals = {
  subTotal: number
  tax: number
  total: number
}

export type OrderSummary = {
  id: string
  subTotal: number
  tax: number
  total: number
  itemsInOrder: number
  isPaid: boolean
  paidAt?: Date | null
  createdAt: Date
  updatedAt: Date
  userId: string
  transactionId?: string | null
}

export type OrderListItem = OrderSummary & {
  OrderAddress?: {
    firstName: string
    lastName: string
  } | null
}

export type OrderDetail = OrderSummary & {
  OrderAddress?: {
    firstName: string
    lastName: string
    address: string
    address2?: string | null
    postalCode: string
    city: string
    phone: string
    countryId: string
  } | null
  OrderItem: {
    price: number
    quantity: number
    size: Size
    product: {
      title: string
      slug: string
      ProductImage: { url: string }[]
    }
  }[]
}

export type OrderResult = {
  ok: boolean
  message?: string
  order?: { id: string }
}

export type OrderListResult = {
  ok: boolean
  message?: string
  orders?: OrderListItem[]
}

export type OrderDetailResult = {
  ok: boolean
  message?: string
  order?: OrderDetail
}

export const TAX_RATE = 0.15

export const calculateOrderTotals = (
  productIds: ProductToOrder[],
  products: { id: string; price: number }[]
): OrderTotals => {
  return productIds.reduce(
    (totals, item) => {
      const product = products.find((p) => p.id === item.productId)

      if (!product) throw new AppError('NOT_FOUND', `${item.productId} no existe`)

      const subTotal = product.price * item.quantity

      totals.subTotal += subTotal
      totals.tax += subTotal * TAX_RATE
      totals.total += subTotal * (1 + TAX_RATE)

      return totals
    },
    { subTotal: 0, tax: 0, total: 0 }
  )
}

export const countItemsInOrder = (productIds: ProductToOrder[]): number => {
  return productIds.reduce((count, p) => count + p.quantity, 0)
}
