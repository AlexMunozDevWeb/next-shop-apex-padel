import { IoCompassOutline } from 'react-icons/io5'
import { EmptyState } from './EmptyState'

export const PageNotFound = () => {
  return (
    <EmptyState
      icon={<IoCompassOutline className="h-10 w-10" />}
      title="Página no encontrada"
      description="El contenido que buscas no existe o ya no está disponible. Vuelve al catálogo para seguir explorando."
      action={{ href: '/', label: 'Volver al inicio' }}
    />
  )
}
