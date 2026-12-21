import { IoCartOutline } from 'react-icons/io5'
import { EmptyState } from '@/modules/shared/ui/components'

export default function EmptyPage() {
  return (
    <EmptyState
      icon={<IoCartOutline className="h-10 w-10" />}
      title="Tu carrito está vacío"
      description="Explora el catálogo de palas, calzado y textil y añade lo que necesites para tu próximo partido."
      action={{ href: '/', label: 'Explorar productos' }}
    />
  )
}
