export const revalidate = 0

import { redirect } from 'next/navigation'
import { getOrdersByUser } from '@/modules/order/controller/orderActions'
import { OrdersTable } from '@/modules/order/ui/components/OrdersTable'
import { Title } from '@/modules/shared/ui/components'

export const metadata = { title: 'Mis pedidos' }

export default async function OrdersPage() {
  const { ok, orders = [] } = await getOrdersByUser()

  if (!ok) {
    redirect('/auth/login')
  }

  return (
    <div className="app-container space-y-6 pb-16">
      <Title
        title="Mis pedidos"
        subtitle="Consulta el historial de tus pedidos y su estado de pago."
      />

      <OrdersTable
        orders={orders}
        caption="Tus pedidos"
        emptyMessage="Todavía no has realizado ningún pedido."
      />
    </div>
  )
}
