import Link from 'next/link'
import { IoChevronForwardOutline } from 'react-icons/io5'
import type { OrderListItem } from '@/modules/order/domain'
import { currencyFormat } from '@/modules/shared/ui/utils'
import { PaymentBadge } from './PaymentBadge'

interface Props {
  orders: OrderListItem[]
  caption: string
  emptyMessage: string
  showCustomer?: boolean
}

const dateFormat = new Intl.DateTimeFormat('es-ES', { dateStyle: 'medium' })

/** Tabla de pedidos compartida por "Mis pedidos" y la gestión de pedidos. */
export const OrdersTable = ({ orders, caption, emptyMessage, showCustomer = true }: Props) => {
  if (orders.length === 0) {
    return <p className="card-muted text-on-surface-variant p-10 text-center text-sm">{emptyMessage}</p>
  }

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="data-table">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr>
              <th scope="col">Pedido</th>
              <th scope="col">Fecha</th>
              {showCustomer && <th scope="col">Destinatario</th>}
              <th scope="col">Total</th>
              <th scope="col">Estado</th>
              <th scope="col">
                <span className="sr-only">Acciones</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => {
              const shortId = order.id.split('-').at(-1)
              return (
                <tr key={order.id}>
                  <td className="font-mono font-bold">#{shortId}</td>
                  <td className="text-on-surface-variant whitespace-nowrap">
                    {dateFormat.format(new Date(order.createdAt))}
                  </td>
                  {showCustomer && (
                    <td className="font-medium">
                      {order.OrderAddress?.firstName} {order.OrderAddress?.lastName}
                    </td>
                  )}
                  <td className="font-bold whitespace-nowrap">{currencyFormat(order.total)}</td>
                  <td>
                    <PaymentBadge isPaid={order.isPaid} />
                  </td>
                  <td className="text-right">
                    <Link
                      href={`/orders/${order.id}`}
                      className="btn-outline min-h-9 px-3 py-1.5 normal-case"
                      aria-label={`Ver detalle del pedido ${shortId}`}
                    >
                      Ver detalle
                      <IoChevronForwardOutline
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                    </Link>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
