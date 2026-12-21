import Link from 'next/link'
import { ProductsInCart } from '@/modules/shared/ui/components/ProductsInCart'
import { OrderSummary } from '@/modules/shared/ui/components/OrderSummary'
import { CheckoutSteps } from '@/modules/shared/ui/components'
import { titleFont } from '@/modules/config/fonts'
import { IoArrowBackOutline, IoLockClosedOutline } from 'react-icons/io5'

export default function CartPage() {
  return (
    <div className="app-container space-y-8 pb-16">
      <CheckoutSteps
        current={1}
        title="Tu carrito"
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <section
          aria-label="Productos del carrito"
          className="space-y-6 lg:col-span-7"
        >
          <ProductsInCart />

          <Link
            href="/"
            className="text-on-surface-variant hover:text-primary-fixed inline-flex min-h-11 items-center gap-2 text-xs font-extrabold tracking-wider uppercase transition-colors"
          >
            <IoArrowBackOutline
              className="h-4 w-4"
              aria-hidden="true"
            />
            Seguir comprando
          </Link>
        </section>

        <aside
          aria-labelledby="cart-summary-title"
          className="lg:col-span-5"
        >
          <div className="card space-y-6 p-6 lg:sticky lg:top-24">
            <h2
              id="cart-summary-title"
              className={`${titleFont.className} border-surface-highest border-b pb-3 text-lg font-black text-white`}
            >
              Resumen del pedido
            </h2>

            <OrderSummary />

            <Link
              className="btn-primary w-full py-4"
              href="/checkout/address"
            >
              Continuar con el envío
            </Link>

            <p className="text-on-surface-variant flex items-center justify-center gap-2 text-xs">
              <IoLockClosedOutline
                className="text-primary-fixed h-4 w-4"
                aria-hidden="true"
              />
              Pago seguro con PayPal
            </p>
          </div>
        </aside>
      </div>
    </div>
  )
}
