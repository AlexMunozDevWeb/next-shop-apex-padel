import { z } from 'zod'
import { SIZES, type Size } from '@/modules/products/domain'
import { AppError, fromCents, toCents } from '@/modules/shared/domain'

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
  totalPages?: number
}

export type OrderPageQuery = { page: number; pageSize: number }

export const DEFAULT_ORDERS_PAGE_SIZE = 10

/** Normaliza la página solicitada: entero, mínimo 1. */
export const normalizePage = (page: unknown): number => {
  const value = Math.floor(Number(page))
  return Number.isFinite(value) && value >= 1 ? value : 1
}

export type OrderDetailResult = {
  ok: boolean
  message?: string
  order?: OrderDetail
}

export const TAX_RATE = 0.15

/**
 * Calcula subtotal, impuesto y total de unas líneas de pedido o carrito.
 *
 * Se opera en céntimos y el impuesto se redondea sobre el subtotal, de modo
 * que total = subTotal + tax siempre cuadra al céntimo.
 */
export const calculateLineTotals = (lines: { price: number; quantity: number }[]): OrderTotals => {
  const subTotalCents = lines.reduce((sum, line) => sum + toCents(line.price) * line.quantity, 0)
  const taxCents = Math.round(subTotalCents * TAX_RATE)

  return {
    subTotal: fromCents(subTotalCents),
    tax: fromCents(taxCents),
    total: fromCents(subTotalCents + taxCents),
  }
}

export const calculateOrderTotals = (
  productIds: ProductToOrder[],
  products: { id: string; price: number }[]
): OrderTotals => {
  const lines = productIds.map((item) => {
    const product = products.find((p) => p.id === item.productId)

    if (!product) throw new AppError('NOT_FOUND', `${item.productId} no existe`)

    return { price: product.price, quantity: item.quantity }
  })

  return calculateLineTotals(lines)
}

export const countItemsInOrder = (productIds: ProductToOrder[]): number => {
  return productIds.reduce((count, p) => count + p.quantity, 0)
}
