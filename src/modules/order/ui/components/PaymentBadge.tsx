import { IoCardOutline, IoCheckmarkCircleOutline } from 'react-icons/io5'

export const PaymentBadge = ({ isPaid }: { isPaid: boolean }) => (
  <span className={isPaid ? 'badge-success' : 'badge-danger'}>
    {isPaid ? (
      <IoCheckmarkCircleOutline
        className="h-3.5 w-3.5"
        aria-hidden="true"
      />
    ) : (
      <IoCardOutline
        className="h-3.5 w-3.5"
        aria-hidden="true"
      />
    )}
    {isPaid ? 'Pagado' : 'Pendiente de pago'}
  </span>
)
