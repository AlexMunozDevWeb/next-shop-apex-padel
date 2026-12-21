import { TopMenu, Sidebar, Footer } from '@/modules/shared/ui/components'

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-surface text-on-surface flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="bg-primary-fixed text-on-primary-fixed sr-only z-[60] rounded-lg px-4 py-2 text-sm font-bold focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Saltar al contenido
      </a>

      <TopMenu />
      <Sidebar />

      <main
        id="main-content"
        tabIndex={-1}
        className="w-full flex-1 pt-16 pb-24 focus:outline-none"
      >
        {children}
      </main>

      <Footer />
    </div>
  )
}
