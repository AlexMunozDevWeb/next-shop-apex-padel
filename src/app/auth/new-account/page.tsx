import { IoFlashOutline, IoLocationOutline } from 'react-icons/io5'
import { AuthShell } from '@/modules/auth/ui/components/AuthShell'
import { RegisterForm } from '@/modules/user/ui/components/RegisterForm'

export const metadata = { title: 'Crear cuenta' }

export default function NewAccountPage() {
  return (
    <AuthShell
      title="Crear cuenta"
      subtitle="Completa tus datos para empezar a comprar."
      headline="Prepárate para tu próximo partido."
      intro="Con una cuenta puedes guardar tu dirección de envío y seguir todos tus pedidos."
      benefits={[
        {
          icon: IoLocationOutline,
          title: 'Dirección guardada',
          description: 'Recuerda tu dirección para no escribirla cada vez.',
        },
        { icon: IoFlashOutline, title: 'Checkout más rápido', description: 'Pasa del carrito al pago en pocos pasos.' },
      ]}
    >
      <RegisterForm />
    </AuthShell>
  )
}
