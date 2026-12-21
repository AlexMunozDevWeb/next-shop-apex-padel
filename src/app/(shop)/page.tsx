export const revalidate = 60

import { getPaginatedProductWithImages } from '@/modules/products/controller/productActions'
import { redirect } from 'next/navigation'
import { Pagination } from '@/modules/shared/ui/components'
import { ProductGrid } from '@/modules/products/ui/components'
import { titleFont } from '@/modules/config/fonts'
import Link from 'next/link'
import { IoArrowForwardOutline, IoCubeOutline, IoHeadsetOutline, IoShieldCheckmarkOutline } from 'react-icons/io5'

interface Props {
  searchParams: Promise<{
    page?: string
  }>
}

export default async function Home({ searchParams }: Props) {
  const { page: pageParam } = await searchParams
  const page = pageParam ? parseInt(pageParam) : 1

  const { products, totalPages } = await getPaginatedProductWithImages({ page })

  if (products.length === 0 && page > 1) {
    redirect('/')
  }

  return (
    <div className="space-y-12">
      <section className="hero-section-height bg-surface relative flex w-full items-center overflow-hidden px-4 py-16 sm:px-10">
        <div
          aria-hidden="true"
          className="absolute inset-0 z-0"
        >
          <div
            className="h-full w-full scale-105 bg-cover bg-center"
            style={{
              backgroundImage:
                "url('https://images.pexels.com/photos/38155778/pexels-photo-38155778.jpeg?auto=compress&cs=tinysrgb&w=1600')",
            }}
          />
          <div className="from-surface via-surface/60 absolute inset-0 bg-gradient-to-t to-transparent" />
          <div className="from-surface via-surface/70 absolute inset-0 bg-gradient-to-r to-transparent" />
        </div>

        <div className="app-container relative z-10 w-full">
          <div className="max-w-xl space-y-5">
            <span className="badge-brand shadow-lg">Pro performance</span>

            <h1
              className={`${titleFont.className} text-4xl leading-none font-black tracking-tight text-white drop-shadow-md sm:text-6xl`}
            >
              TODO PARA DOMINAR LA PISTA
            </h1>

            <p className="text-on-surface-variant text-sm leading-relaxed font-medium sm:text-base">
              Equípate con la tecnología de los campeones del World Padel Tour. Palas, calzado y textil de máximo nivel.
            </p>

            <div className="pt-2">
              <Link
                href="#novedades"
                className="btn-primary text-sm"
              >
                Ver catálogo
                <IoArrowForwardOutline
                  className="h-4 w-4"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="app-container space-y-12">
        <section
          aria-labelledby="collections-title"
          className="space-y-6"
        >
          <h2
            id="collections-title"
            className={`${titleFont.className} text-on-surface text-2xl font-extrabold`}
          >
            Explora las colecciones
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Link
              href="/gender/men"
              className="group bg-surface-low relative col-span-1 flex min-h-56 items-end overflow-hidden rounded-2xl shadow-xl sm:col-span-2"
            >
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                style={{
                  backgroundImage:
                    "url('https://images.unsplash.com/photo-1613918431208-674b488730a3?auto=format&fit=crop&q=80&w=1000')",
                }}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent"
              />
              <div className="relative p-6">
                <h3 className={`${titleFont.className} text-2xl font-black text-white`}>Hombre</h3>
                <p className="text-primary-fixed mt-1 inline-flex items-center gap-1 text-xs font-bold">
                  Ver colección
                  <IoArrowForwardOutline
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </p>
              </div>
            </Link>
            <Link
              href="/gender/women"
              className="group bg-surface-low relative col-span-1 flex min-h-56 items-end overflow-hidden rounded-2xl shadow-xl"
            >
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                style={{
                  backgroundImage:
                    "url('https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&q=80&w=800')",
                }}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent"
              />
              <div className="relative p-6">
                <h3 className={`${titleFont.className} text-2xl font-black text-white`}>Mujer</h3>
                <p className="text-primary-fixed mt-1 inline-flex items-center gap-1 text-xs font-bold">
                  Ver colección
                  <IoArrowForwardOutline
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </p>
              </div>
            </Link>
            <Link
              href="/gender/kid"
              className="group bg-surface-low relative col-span-1 flex min-h-56 items-end overflow-hidden rounded-2xl shadow-xl"
            >
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                style={{
                  backgroundImage:
                    "url('https://images.unsplash.com/photo-1519766304817-4f37bda74a29?auto=format&fit=crop&q=80&w=800')",
                }}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent"
              />
              <div className="relative p-6">
                <h3 className={`${titleFont.className} text-2xl font-black text-white`}>Junior</h3>
                <p className="text-primary-fixed mt-1 inline-flex items-center gap-1 text-xs font-bold">
                  Ver colección
                  <IoArrowForwardOutline
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </p>
              </div>
            </Link>
            <Link
              href="/gender/unisex"
              className="group bg-surface-low relative col-span-1 flex min-h-56 items-end overflow-hidden rounded-2xl shadow-xl sm:col-span-2"
            >
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                style={{
                  backgroundImage:
                    "url('https://images.pexels.com/photos/38155778/pexels-photo-38155778.jpeg?auto=compress&cs=tinysrgb&w=1000')",
                }}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent"
              />
              <div className="relative p-6">
                <h3 className={`${titleFont.className} text-2xl font-black text-white`}>Unisex</h3>
                <p className="text-primary-fixed mt-1 inline-flex items-center gap-1 text-xs font-bold">
                  Ver colección
                  <IoArrowForwardOutline
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </p>
              </div>
            </Link>
          </div>
        </section>

        {/* Novedades Elite Section */}
        <section
          id="novedades"
          aria-labelledby="catalog-title"
          className="scroll-mt-24 space-y-6"
        >
          <h2
            id="catalog-title"
            className={`${titleFont.className} text-on-surface text-2xl font-extrabold`}
          >
            Todo el catálogo
          </h2>

          <ProductGrid products={products} />

          <Pagination totalPages={totalPages} />
        </section>

        <section
          aria-label="Ventajas"
          className="card-muted p-8"
        >
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div className="flex items-start space-x-4">
              <div
                aria-hidden="true"
                className="bg-surface-highest text-primary-fixed flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl"
              >
                <IoCubeOutline className="h-7 w-7" />
              </div>
              <div className="space-y-1">
                <h3 className={`${titleFont.className} text-base font-bold text-white`}>Envío en 24/48h</h3>
                <p className="text-on-surface-variant text-xs">Envío gratuito y asegurado en todos los pedidos.</p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div
                aria-hidden="true"
                className="bg-surface-highest text-primary-fixed flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl"
              >
                <IoShieldCheckmarkOutline className="h-7 w-7" />
              </div>
              <div className="space-y-1">
                <h3 className={`${titleFont.className} text-base font-bold text-white`}>Garantía Oficial</h3>
                <p className="text-on-surface-variant text-xs">
                  Distribuidores autorizados de todas las marcas de pádel.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div
                aria-hidden="true"
                className="bg-surface-highest text-primary-fixed flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl"
              >
                <IoHeadsetOutline className="h-7 w-7" />
              </div>
              <div className="space-y-1">
                <h3 className={`${titleFont.className} text-base font-bold text-white`}>Asesoramiento Pro</h3>
                <p className="text-on-surface-variant text-xs">
                  Nuestros expertos te ayudan a elegir la pala ideal para tu juego.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
