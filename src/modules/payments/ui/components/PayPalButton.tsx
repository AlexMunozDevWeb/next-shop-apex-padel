'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { PayPalButtons, usePayPalScriptReducer } from '@paypal/react-paypal-js'
import type { OnApproveActions, OnApproveData } from '@paypal/paypal-js'
import { createPayPalOrder, paypalCheckPayment } from '@/modules/payments/controller/paymentActions'

interface Props {
  orderId: string
}

export const PayPalButton = ({ orderId }: Props) => {
  const [{ isPending }] = usePayPalScriptReducer()
  const [errorMessage, setErrorMessage] = useState('')
  const router = useRouter()

  if (isPending) {
    return (
      <div className="mb-16 animate-pulse">
        <div className="h-11 rounded bg-gray-300" />
        <div className="mt-2 h-11 rounded bg-gray-300" />
      </div>
    )
  }

  // El pedido de PayPal se crea en el servidor con el total del pedido guardado.
  const createOrder = async (): Promise<string> => {
    const result = await createPayPalOrder(orderId)

    if (!result.ok) {
      setErrorMessage(result.message)
      throw new Error(result.message)
    }

    return result.transactionId
  }

  const onApprove = async (data: OnApproveData, actions: OnApproveActions) => {
    const details = await actions.order?.capture()

    if (!details?.id) return

    const result = await paypalCheckPayment(details.id)

    if (!result.ok) {
      setErrorMessage(result.message ?? 'No se pudo verificar el pago')
      return
    }

    router.refresh()
  }

  return (
    <div className="relative z-0 space-y-3">
      {errorMessage && (
        <div className="rounded-xl border border-red-800 bg-red-950/60 p-3.5 text-xs font-semibold text-red-300">
          {errorMessage}
        </div>
      )}
      <PayPalButtons
        createOrder={createOrder}
        onApprove={onApprove}
      />
    </div>
  )
}
