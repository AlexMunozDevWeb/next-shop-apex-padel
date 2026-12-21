import Link from 'next/link'
import { IoCardOutline, IoCubeOutline } from 'react-icons/io5'
import { AuthShell } from '@/modules/auth/ui/components/AuthShell'
import { LoginForm } from '@/modules/auth/ui/components/LoginForm'

export const metadata = { title: 'Iniciar sesión' }

export default function LoginPage() {
  return (
    <AuthShell
      title="Iniciar sesión"
      subtitle="Accede a tu cuenta para gestionar tus pedidos."
      headline="Todo tu equipamiento, en un solo lugar."
      intro="Inicia sesión para completar tus compras y consultar el estado de tus pedidos."
      benefits={[
        {
          icon: IoCubeOutline,
          title: 'Sigue tus pedidos',
          description: 'Consulta el estado y el detalle de cada compra.',
        },
        { icon: IoCardOutline, title: 'Pago seguro', description: 'Pagos procesados por PayPal.' },
      ]}
      footer={
        <p className="text-on-surface-variant text-center text-sm">
          ¿Aún no tienes cuenta?{' '}
          <Link
            href="/auth/new-account"
            className="text-primary-fixed font-bold hover:underline"
          >
            Crear una cuenta
          </Link>
        </p>
      }
    >
      <LoginForm />
    </AuthShell>
  )
}
