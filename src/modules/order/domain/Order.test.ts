import { describe, expect, it } from 'vitest'
import { calculateOrderTotals, countItemsInOrder, MAX_QUANTITY_PER_LINE, parseOrderItems, TAX_RATE } from './Order'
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
