import { describe, expect, it } from 'vitest'
import { findStockIssues } from './stock'

const stocks = [
  { id: 'p1', title: 'Pala Pro', inStock: 3 },
  { id: 'p2', title: 'Zapatilla', inStock: 0 },
]

describe('findStockIssues', () => {
  it('no reporta nada si hay stock suficiente', () => {
    expect(findStockIssues([{ productId: 'p1', quantity: 3 }], stocks)).toEqual([])
  })

  it('suma las líneas del mismo producto en distintas tallas', () => {
    expect(
      findStockIssues(
        [
          { productId: 'p1', quantity: 2 },
          { productId: 'p1', quantity: 2 },
        ],
        stocks
      )
    ).toEqual([{ productId: 'p1', title: 'Pala Pro', requested: 4, available: 3 }])
  })

  it('reporta productos agotados o inexistentes', () => {
    const issues = findStockIssues(
      [
        { productId: 'p2', quantity: 1 },
        { productId: 'p9', quantity: 1 },
      ],
      stocks
    )

    expect(issues.map((i) => [i.productId, i.available])).toEqual([
      ['p2', 0],
      ['p9', 0],
    ])
  })
})
