/** Esqueletos de carga reutilizados por los `loading.tsx` de las rutas. */

export const ProductGridSkeleton = ({ items = 8 }: { items?: number }) => (
  <div
    className="app-container space-y-8 pb-16"
    aria-busy="true"
    aria-label="Cargando productos"
  >
    <div className="bg-surface-container h-10 w-64 animate-pulse rounded-xl" />
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: items }).map((_, index) => (
        <div
          key={index}
          className="space-y-3"
        >
          <div className="bg-surface-container aspect-square animate-pulse rounded-2xl" />
          <div className="bg-surface-container h-4 w-3/4 animate-pulse rounded" />
          <div className="bg-surface-container h-4 w-1/3 animate-pulse rounded" />
        </div>
      ))}
    </div>
  </div>
)

export const ProductDetailSkeleton = () => (
  <div
    className="app-container grid grid-cols-1 gap-8 pb-16 md:grid-cols-2"
    aria-busy="true"
    aria-label="Cargando producto"
  >
    <div className="bg-surface-container aspect-square animate-pulse rounded-2xl" />
    <div className="space-y-4">
      <div className="bg-surface-container h-10 w-3/4 animate-pulse rounded-xl" />
      <div className="bg-surface-container h-6 w-1/4 animate-pulse rounded" />
      <div className="bg-surface-container h-32 animate-pulse rounded-xl" />
      <div className="bg-surface-container h-12 w-1/2 animate-pulse rounded-xl" />
    </div>
  </div>
)
