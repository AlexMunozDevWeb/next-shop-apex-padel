export const revalidate = 0

import { redirect } from 'next/navigation'
import { getPaginatedOrders } from '@/modules/order/controller/orderActions'
import { OrdersTable } from '@/modules/order/ui/components/OrdersTable'
import { Pagination, Title } from '@/modules/shared/ui/components'

export const metadata = { title: 'Gestión de pedidos' }

interface Props {
  searchParams: Promise<{ page?: string }>
}

export default async function AdminOrdersPage({ searchParams }: Props) {
  const { page } = await searchParams
  const { ok, orders = [], totalPages = 1 } = await getPaginatedOrders(Number(page))

  if (!ok) {
    redirect('/auth/login')
  }

  return (
    <div className="space-y-6">
      <Title
        eyebrow="Administración"
        title="Pedidos"
        subtitle="Supervisa todos los pedidos recibidos en la tienda."
      />

      <OrdersTable
        orders={orders}
        caption="Pedidos de la tienda"
        emptyMessage="Aún no se ha recibido ningún pedido."
      />

      <Pagination totalPages={totalPages} />
    </div>
  )
}
