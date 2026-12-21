import clsx from 'clsx'
import { IoCardOutline, IoCheckmarkCircleOutline } from 'react-icons/io5'

interface Props {
  isPaid: boolean
}

export const OrderStatus = ({ isPaid }: Props) => {
  return (
    <p
      role="status"
      className={clsx('flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-bold', {
        'border-danger/40 bg-danger-container text-danger': !isPaid,
        'border-success/40 bg-success-container text-success': isPaid,
      })}
    >
      <span className="flex items-center gap-2">
        {isPaid ? (
          <IoCheckmarkCircleOutline
            className="h-5 w-5"
            aria-hidden="true"
          />
        ) : (
          <IoCardOutline
            className="h-5 w-5"
            aria-hidden="true"
          />
        )}
        {isPaid ? 'Pedido pagado' : 'Pendiente de pago'}
      </span>
      <span className="text-xs font-semibold opacity-80">{isPaid ? 'Confirmado' : 'Completa el pago abajo'}</span>
    </p>
  )
}
