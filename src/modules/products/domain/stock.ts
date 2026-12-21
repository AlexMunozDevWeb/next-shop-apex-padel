export type StockRequest = { productId: string; quantity: number }
export type ProductStock = { id: string; title: string; inStock: number }

export type StockIssue = {
  productId: string
  title: string
  requested: number
  available: number
}

/**
 * Detecta las líneas que superan el stock disponible.
 *
 * El stock es por producto (no por talla), así que se suman las cantidades
 * de todas las líneas del mismo producto. Un producto que ya no existe se
 * reporta con disponibilidad 0.
 */
export const findStockIssues = (requests: StockRequest[], stocks: ProductStock[]): StockIssue[] => {
  const requestedByProduct = new Map<string, number>()

  for (const { productId, quantity } of requests) {
    requestedByProduct.set(productId, (requestedByProduct.get(productId) ?? 0) + quantity)
  }

  return [...requestedByProduct.entries()].flatMap(([productId, requested]) => {
    const stock = stocks.find((s) => s.id === productId)
    const available = stock?.inStock ?? 0

    return requested > available
      ? [{ productId, title: stock?.title ?? 'Producto no disponible', requested, available }]
      : []
  })
}
