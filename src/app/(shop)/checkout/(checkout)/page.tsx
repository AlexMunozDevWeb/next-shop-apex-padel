import Link from 'next/link'
import { ProductsInCheckout } from '@/modules/payments/ui/components/ProductsInCheckout'
import { PlaceOrder } from '@/modules/payments/ui/components/PlaceOrder'
import { CheckoutSteps } from '@/modules/shared/ui/components'
import { IoPencilOutline } from 'react-icons/io5'

export default function CheckoutPage() {
  return (
    <div className="app-container space-y-8 pb-16">
      <CheckoutSteps
        current={3}
        title="Revisa y confirma"
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <section
          aria-label="Productos del pedido"
          className="space-y-4 lg:col-span-7"
        >
          <div className="flex justify-end">
            <Link
              href="/cart"
              className="btn-outline"
            >
              <IoPencilOutline
                className="h-4 w-4"
                aria-hidden="true"
              />
              Editar carrito
            </Link>
          </div>
          <ProductsInCheckout />
        </section>

        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-24">
            <PlaceOrder />
          </div>
        </div>
      </div>
    </div>
  )
}
