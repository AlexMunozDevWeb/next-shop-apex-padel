import { describe, expect, it } from 'vitest'
import { toGatewayAmount, validateCapturedPayment, type PayableOrder } from './Payment'
import type { PayPalOrderStatusResponse } from './PayPal'

const order: PayableOrder = { id: 'order-1', userId: 'user-1', total: 115, isPaid: false, transactionId: 'pp-1' }

const gatewayOrder = (
  overrides: { id?: string; status?: string; invoice?: string; value?: string; currency?: string } = {}
) =>
  ({
    id: overrides.id ?? 'pp-1',
    status: overrides.status ?? 'COMPLETED',
    purchase_units: [
      {
        invoice_id: overrides.invoice ?? 'order-1',
        amount: { currency_code: overrides.currency ?? 'EUR', value: overrides.value ?? '115.00' },
      },
    ],
  }) as unknown as PayPalOrderStatusResponse

describe('toGatewayAmount', () => {
  it('formatea con dos decimales', () => {
    expect(toGatewayAmount(115)).toBe('115.00')
    expect(toGatewayAmount(10.005)).toBe('10.01')
  })
})

describe('validateCapturedPayment', () => {
  it('acepta un pago completo por el importe exacto', () => {
    expect(validateCapturedPayment(order, gatewayOrder()).ok).toBe(true)
  })

  it('rechaza un importe distinto al total del pedido', () => {
    expect(validateCapturedPayment(order, gatewayOrder({ value: '0.01' })).ok).toBe(false)
  })

  it('rechaza otra moneda', () => {
    expect(validateCapturedPayment(order, gatewayOrder({ currency: 'USD' })).ok).toBe(false)
  })

  it('rechaza un pago asociado a otro pedido', () => {
    expect(validateCapturedPayment(order, gatewayOrder({ invoice: 'order-2' })).ok).toBe(false)
  })

  it('rechaza una transacción que no es la registrada en el pedido', () => {
    expect(validateCapturedPayment(order, gatewayOrder({ id: 'pp-otro' })).ok).toBe(false)
  })

  it('rechaza un pago no completado', () => {
    expect(validateCapturedPayment(order, gatewayOrder({ status: 'APPROVED' })).ok).toBe(false)
  })
})
