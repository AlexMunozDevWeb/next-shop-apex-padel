import { describe, expect, it } from 'vitest'
import {
  calculateLineTotals,
  calculateOrderTotals,
  countItemsInOrder,
  MAX_QUANTITY_PER_LINE,
  parseOrderItems,
  TAX_RATE,
} from './Order'
import { AppError } from '@/modules/shared/domain'

const products = [
  { id: 'p1', price: 100 },
  { id: 'p2', price: 50 },
]

describe('calculateOrderTotals', () => {
  it('calcula subtotal, impuestos y total', () => {
    const totals = calculateOrderTotals(
      [
        { productId: 'p1', quantity: 2, size: 'M' },
        { productId: 'p2', quantity: 1, size: 'L' },
      ],
      products
    )

    expect(totals.subTotal).toBe(250)
    expect(totals.tax).toBeCloseTo(250 * TAX_RATE)
    expect(totals.total).toBeCloseTo(250 * (1 + TAX_RATE))
  })

  it('lanza AppError cuando el producto no existe', () => {
    expect(() => calculateOrderTotals([{ productId: 'missing', quantity: 1, size: 'M' }], products)).toThrowError(
      AppError
    )
  })
})

describe('countItemsInOrder', () => {
  it('suma las cantidades de todas las líneas', () => {
    const count = countItemsInOrder([
      { productId: 'p1', quantity: 2, size: 'M' },
      { productId: 'p2', quantity: 3, size: 'L' },
    ])

    expect(count).toBe(5)
  })
})

describe('parseOrderItems', () => {
  it('acepta líneas válidas', () => {
    expect(parseOrderItems([{ productId: 'p1', quantity: 2, size: 'M' }]).ok).toBe(true)
  })

  it.each([0, -3, 1.5, MAX_QUANTITY_PER_LINE + 1])('rechaza la cantidad %s', (quantity) => {
    expect(parseOrderItems([{ productId: 'p1', quantity, size: 'M' }]).ok).toBe(false)
  })

  it('rechaza tallas desconocidas', () => {
    expect(parseOrderItems([{ productId: 'p1', quantity: 1, size: 'XXXXL' }]).ok).toBe(false)
  })

  it('rechaza un pedido vacío', () => {
    expect(parseOrderItems([]).ok).toBe(false)
  })
})

describe('calculateLineTotals', () => {
  it('evita errores de coma flotante y cuadra al céntimo', () => {
    const totals = calculateLineTotals([
      { price: 0.1, quantity: 1 },
      { price: 0.2, quantity: 1 },
    ])

    expect(totals.subTotal).toBe(0.3)
    expect(totals.tax).toBe(0.05)
    expect(totals.total).toBe(0.35)
  })

  it('total = subTotal + tax', () => {
    const totals = calculateLineTotals([{ price: 19.99, quantity: 3 }])

    expect(totals.subTotal).toBe(59.97)
    expect(Math.round((totals.subTotal + totals.tax) * 100)).toBe(Math.round(totals.total * 100))
  })
})
