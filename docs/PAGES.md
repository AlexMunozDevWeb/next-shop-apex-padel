# Páginas del proyecto

## Rutas públicas

| Ruta                | Archivo                                       |
| ------------------- | --------------------------------------------- |
| `/`                 | `src/app/(shop)/page.tsx`                     |
| `/product/[slug]`   | `src/app/(shop)/product/[slug]/page.tsx`      |
| `/gender/[gender]`  | `src/app/(shop)/gender/[gender]/page.tsx`     |
| `/cart`             | `src/app/(shop)/cart/page.tsx`                |
| `/checkout`         | `src/app/(shop)/checkout/(checkout)/page.tsx` |
| `/checkout/address` | `src/app/(shop)/checkout/address/page.tsx`    |
| `/orders`           | `src/app/(shop)/orders/page.tsx`              |
| `/orders/[id]`      | `src/app/(shop)/orders/[id]/page.tsx`         |
| `/profile`          | `src/app/(shop)/profile/page.tsx`             |
| `/empty`            | `src/app/(shop)/empty/page.tsx`               |

## Rutas de autenticación

| Ruta                | Archivo                             |
| ------------------- | ----------------------------------- |
| `/auth/login`       | `src/app/auth/login/page.tsx`       |
| `/auth/new-account` | `src/app/auth/new-account/page.tsx` |

## Rutas de admin

| Ruta                    | Archivo                                        |
| ----------------------- | ---------------------------------------------- |
| `/admin/products`       | `src/app/(shop)/admin/products/page.tsx`       |
| `/admin/product/[slug]` | `src/app/(shop)/admin/product/[slug]/page.tsx` |
| `/admin/orders`         | `src/app/(shop)/admin/orders/page.tsx`         |
| `/admin/users`          | `src/app/(shop)/admin/users/page.tsx`          |

**Total: 16 páginas**

## Rutas de metadatos (SEO)

| Ruta           | Archivo              | Notas                                                         |
| -------------- | -------------------- | ------------------------------------------------------------- |
| `/robots.txt`  | `src/app/robots.ts`  | Excluye admin, checkout, pedidos, perfil, carrito, auth y API |
| `/sitemap.xml` | `src/app/sitemap.ts` | Inicio, géneros y fichas de producto; se regenera cada hora   |

Las fichas de producto incluyen además JSON-LD `schema.org/Product` (`buildProductJsonLd`).

## Control de acceso

El proxy (`src/proxy.ts` + `auth.config.ts`) aplica `getRouteAccess()`: `/checkout`, `/orders` y `/profile` exigen sesión, y `/admin` exige rol `admin`. Los controllers vuelven a comprobar sesión y rol en cada operación.
