# Arquitectura — Apex Padel Store

> Documento de arquitectura de **next-shop-apex-padel**. Describe cómo se organiza el sistema, las capas, los patrones aplicados y las decisiones de diseño relevantes. Se alinea con las convenciones definidas en [`AGENTS.md`](../AGENTS.md) y con la [Documentación Técnica](./DOCUMENTACION-TECNICA.md).

---

## Tabla de contenidos

1. [Visión general](#1-visión-general)
2. [Principios arquitectónicos](#2-principios-arquitectónicos)
3. [Arquitectura hexagonal](#3-arquitectura-hexagonal)
4. [Capas y responsabilidades](#4-capas-y-responsabilidades)
5. [Estructura del repositorio](#5-estructura-del-repositorio)
6. [Anatomía de un módulo](#6-anatomía-de-un-módulo)
7. [Puertos y adaptadores](#7-puertos-y-adaptadores)
8. [Adaptadores de entrada: Server Actions](#8-adaptadores-de-entrada-server-actions)
9. [Capa de presentación (Next.js App Router)](#9-capa-de-presentación-nextjs-app-router)
10. [Estado del cliente](#10-estado-del-cliente)
11. [Integraciones externas](#11-integraciones-externas)
12. [Modelo de datos y acceso](#12-modelo-de-datos-y-acceso)
13. [Flujos principales](#13-flujos-principales)
14. [Decisiones de diseño y trade-offs](#14-decisiones-de-diseño-y-trade-offs)
15. [Guía para extender el proyecto](#15-guía-para-extender-el-proyecto)
16. [Riesgos y limitaciones](#16-riesgos-y-limitaciones)

---

## 1. Visión general

El proyecto es una aplicación **Next.js full-stack** (React 19, App Router) que sirve UI y ejecuta la lógica de servidor mediante **Server Components**, **Server Actions** y **route handlers** de NextAuth. La lógica de negocio no vive en las páginas ni en los componentes, sino en **módulos de dominio** que se comunican con el exterior a través de **puertos** e **implementaciones (adaptadores)**.

El estilo arquitectónico es una **aproximación pragmática a la arquitectura hexagonal (ports & adapters)**:

- El **dominio** define tipos, reglas y contratos (puertos).
- La **infraestructura** provee las implementaciones concretas (adaptadores Prisma, Cloudinary, PayPal).
- Los **controllers** actúan como _adaptadores de entrada_: traducen la petición del framework al dominio y delegan.
- La **UI** (React/Next.js) consume esos adaptadores de entrada, a través de Server Actions o llamadas directas en el servidor.

```mermaid
flowchart TB
    subgraph Presentación
      RSC["Server Components / Pages"]
      CC["Client Components"]
    end
    subgraph Entrada
      SA["Server Actions ('use server')"]
      ROUTE["Route Handlers (NextAuth)"]
      LAYOUT["Layouts (guards)"]
    end
    subgraph Dominio
      ENT["Tipos / Entidades"]
      RULES["Reglas de negocio"]
      PORTS["Puertos (iXRepository / iXController)"]
    end
    subgraph Infraestructura
      PRISMA["Adaptadores Prisma"]
      PP["Adapter PayPal"]
      CLD["Adapter Cloudinary"]
    end
    RSC --> SA
    CC --> SA
    SA --> PORTS
    ROUTE --> PORTS
    LAYOUT --> PORTS
    PORTS --> PRISMA
    PORTS --> PP
    PORTS --> CLD
    ENT --- RULES
```

---

## 2. Principios arquitectónicos

1. **Núcleo independiente del framework.** El dominio no importa componentes de UI ni utilidades de Next.js; solo depende de tipos y reglas.
2. **Inversión de dependencias.** Los controllers dependen de **interfaces** (`iProductRepository`, `iOrderRepository`, …), no de implementaciones concretas.
3. **Adaptadores de entrada delgados.** Los controllers extraen datos, aplican permisos y delegan; no contienen reglas de negocio complejas.
4. **Organización por dominio.** Cada capacidad (productos, pedidos, pagos, usuarios…) es un módulo cohesionado.
5. **Simplicidad sobre complejidad.** No hay una capa de aplicación separada; la orquestación se resuelve en controllers o en servicios de dominio.
6. **Presentación reutilizable.** Los componentes de UI se agrupan en `ui/` de cada módulo y en un módulo `shared`.

---

## 3. Arquitectura hexagonal

La arquitectura hexagonal de este proyecto se materializa en cuatro capas por módulo:

```
modules/<dominio>/
├── domain/      # Entidades, tipos, reglas y contratos del núcleo
├── infra/       # Adaptadores: puertos (interfaces) + implementaciones
│   └── dto/     # (opcional) DTOs de la infraestructura
├── controller/  # Adaptador de entrada: interfaz + factory + server actions
└── ui/          # Componentes y utilidades de presentación
```

### Criterio de ubicación

- **Puertos** (`iXRepository`): contratos definidos en `infra` (o `domain`, según el módulo) junto al consumo que los da sentido.
- **Implementaciones** (`xRepository`): en `infra`, específicas del motor técnico (Prisma, PayPal, Cloudinary).
- **DTOs:** en `infra/dto` cuando la forma del ORM difiere de la forma pública del dominio (p. ej. `ProductDto` + `productMapper.ts`). Si el repositorio puede devolver directamente la forma del dominio, se devuelve directamente y no se crea un DTO intermedio.
- **Interfaces de controller** (`iXController`): junto al controller que las implementa; compartidas cuando aplica.

---

## 4. Capas y responsabilidades

| Capa                          | Ubicación               | Responsabilidad                                                  | No debe…                                           |
| ----------------------------- | ----------------------- | ---------------------------------------------------------------- | -------------------------------------------------- |
| Presentación (UI)             | `app/`, `modules/**/ui` | Render, interacción, formularios, estado local                   | Contener reglas de negocio                         |
| Entrada (controllers/actions) | `modules/**/controller` | Traducir solicitudes, validar permisos, invalidar caché, delegar | Implementar lógica de negocio o de infraestructura |
| Dominio                       | `modules/**/domain`     | Entidades, tipos, reglas, cálculos, contratos de permisos        | Depender de Next.js, Prisma o proveedores          |
| Infraestructura               | `modules/**/infra`      | Persistencia, clientes externos, mapeo DTO ↔ dominio             | Conocer detalles de UI                             |

### Ejemplos concretos

- **Regla de negocio en dominio:** `calculateOrderTotals` y `countItemsInOrder` en `order/domain/Order.ts`; `canManageUsers` en `user/domain/authorization.ts`.
- **Puerto:** `iOrderRepository` en `order/domain/iOrderRepository.ts` (los puertos viven en el dominio).
- **Adaptador:** `orderRepository` (Prisma, con transacción) en `order/infra/orderRepository.ts`.
- **Adaptador de entrada:** `serverOrderController` + `orderActions` en `order/controller/`.

### Errores y logging

- El dominio lanza **`AppError`** (`shared/domain/errors.ts`) con un código de `ErrorCode` (`NOT_FOUND`, `VALIDATION_ERROR`, `CONFLICT`, `FORBIDDEN`, `INTERNAL_ERROR`…). Cada código tiene asociado su estado HTTP.
- Los adaptadores capturan la excepción, la registran y la traducen a un resultado `{ ok: false, message }` para la capa de presentación.
- **`logger`** (`shared/lib/logger.ts`) centraliza los logs: niveles (`debug`, `info`, `warn`, `error`), redacción de claves sensibles (`password`, `token`, `secret`, …), formato JSON en producción y salida legible en desarrollo.
- Todo `catch` registra el error original con `logger.withError` junto al contexto de la operación (id, slug, `userId`…).

---

## 5. Estructura del repositorio

```
next-shop-apex-padel/
├── prisma/
│   ├── schema.prisma            # Modelo de datos
│   └── migrations/              # Migraciones versionadas
├── public/                      # Assets estáticos (imágenes de seed, etc.)
├── src/
│   ├── app/                     # App Router (rutas, layouts, route handlers)
│   │   ├── (shop)/              # Grupo público + admin
│   │   └── auth/                # Grupo de autenticación
│   ├── generated/prisma/        # Cliente Prisma generado (gitignored)
│   ├── modules/                 # Módulos de dominio (arquitectura hexagonal)
│   │   ├── address/
│   │   ├── auth/
│   │   ├── category/
│   │   ├── config/              # Fuentes y configuración visual
│   │   ├── country/
│   │   ├── order/
│   │   ├── payments/
│   │   ├── products/
│   │   ├── seed/                # Scripts de datos iniciales
│   │   ├── shared/              # Prisma client, componentes y utils comunes
│   │   ├── store/               # Estado global (Zustand)
│   │   └── user/
│   ├── auth.config.ts           # Configuración de NextAuth compartida (la carga el proxy)
│   ├── auth.ts                  # Instancia de NextAuth del runtime de Node (provider credentials)
│   ├── types/                   # Ampliaciones de tipos (next-auth.d.ts)
│   └── proxy.ts                 # Middleware de NextAuth (proxy)
├── docs/                        # Documentación
├── docker-compose.yml           # PostgreSQL local
├── next.config.ts
├── prisma.config.ts
├── eslint.config.mjs
└── .prettierrc
```

### Módulos existentes

| Módulo     | Rol                                                                  |
| ---------- | -------------------------------------------------------------------- |
| `products` | Catálogo, paginación, CRUD, imágenes (Cloudinary)                    |
| `category` | Categorías de producto (puerto + adaptador)                          |
| `country`  | Países para direcciones (puerto + adaptador)                         |
| `order`    | Pedidos: creación transaccional, totales, listado y detalle          |
| `payments` | Integración con PayPal (orden, captura y verificación)               |
| `address`  | Dirección por defecto del usuario (persistencia y store cliente)     |
| `auth`     | Login, logout y registro (wrapper sobre NextAuth)                    |
| `user`     | Usuarios, roles y proveedor de sesión                                |
| `store`    | Estado global (cart, address, ui) — capa de presentación             |
| `shared`   | Logger, errores de dominio, cliente Prisma, componentes y utilidades |
| `config`   | Fuentes (Manrope/Inter)                                              |
| `seed`     | Datos iniciales para desarrollo                                      |

---

## 6. Anatomía de un módulo

Ejemplo canónico (`products`), representativo del patrón común:

```
products/
├── domain/
│   ├── Product.ts              # Tipos: Product, ProductWithImages, Gender, Size (sin Prisma)
│   ├── productInput.ts         # Reglas de entrada: productInputSchema, normalizeSlug, parseTags
│   ├── imageUrl.ts             # resolveImageUrl(): única fuente de verdad de rutas de imagen
│   ├── iProductRepository.ts   # PUERTO (contrato)
│   └── index.ts                # Barrel
├── infra/
│   ├── dto/                    # DTOs de ORM (ProductDto)
│   ├── productMapper.ts        # DTO → dominio
│   ├── cloudinaryImages.ts     # Subida/borrado de imágenes (Cloudinary)
│   ├── productRepository.ts    # ADAPTADOR (Prisma + Cloudinary)
│   └── index.ts
├── controller/
│   ├── productController.ts    # Controller puro (puerto + SessionProvider inyectados)
│   ├── serverProductController.ts  # Composition root (inyecta repositorio y sesión)
│   ├── productActions.ts           # Server Actions ('use server')
│   └── index.ts
└── ui/
    └── components/
        ├── index.ts
        ├── product/…            # AddToCart, ProductForm, ProductImage, selectores, slideshows
        └── products/…           # ProductGrid, ProductGridItem
```

### Patrón de factory + inyección de dependencias

Los controllers se construyen mediante una **factoría que recibe el puerto** y devuelven una implementación del contrato:

```ts
const ProductController = (repo: iProductRepository, getSession: SessionProvider): iProductController => ({ ... })

export const serverProductController = (): iProductController => {
  return ProductController(productRepository, nextAuthSessionProvider)
}
```

Esto desacopla el controller de la implementación concreta y facilita el testing (basta inyectar un repositorio falso). El mismo patrón aparece en todos los módulos: `<Dominio>Controller` (puro, en `<dominio>Controller.ts`) y `server<Dominio>Controller()` (composition root, en `server<Dominio>Controller.ts`): `AddressController`, `CountryController`, `CategoryController`, `OrderController`, `PaymentController`, `AuthController` y `UserController`.

### Inyección de la sesión (`SessionProvider`)

Los controllers que dependen de la identidad del usuario no llaman a `auth()` directamente: reciben un `SessionProvider` (puerto del módulo `user`) que se resuelve en el composition root.

```ts
// controller/orderController.ts — controller puro, testeable
export const OrderController = (repo: iOrderRepository, getSession: SessionProvider): iOrderController => ({ ... })

// controller/serverOrderController.ts — composition root
export const serverOrderController = (): iOrderController => {
  return OrderController(orderRepository, nextAuthSessionProvider)
}
```

Ventajas:

- Los guards de rol y de pertenencia se prueban inyectando un proveedor falso, sin mockear NextAuth.
- El módulo de negocio no depende de la librería de autenticación; solo del puerto `SessionProvider`.

---

## 7. Puertos y adaptadores

| Dominio  | Puerto (contrato)        | Adaptador(es)             | Tecnología              |
| -------- | ------------------------ | ------------------------- | ----------------------- |
| products | `iProductRepository`     | `productRepository`       | Prisma + Cloudinary     |
| order    | `iOrderRepository`       | `orderRepository`         | Prisma (transacciones)  |
| payments | `iPaymentRepository`     | `paymentRepository`       | Prisma                  |
| payments | `iPaymentGateway`        | `paypalGateway`           | REST PayPal (Orders v2) |
| address  | `iAddressRepository`     | `addressRepository`       | Prisma                  |
| country  | `iCountryRepository`     | `countryRepository`       | Prisma                  |
| category | `iCategoryRepository`    | `categoryRepository`      | Prisma                  |
| user     | `iUserRepository`        | `userRepository`          | Prisma                  |
| auth     | `iAuthRepository`        | `authRepository`          | NextAuth + bcryptjs     |
| auth     | `iCredentialsRepository` | `credentialsRepository`   | Prisma + bcryptjs       |
| user     | `SessionProvider`        | `nextAuthSessionProvider` | NextAuth                |

### Convención de nombres

- Interfaces con prefijo `i` (`iProductRepository`, `iProductController`).
- Implementaciones en camelCase (`productRepository`).
- Factorías de controller: `server<Dominio>Controller()` (o `implement<...>Controller()` en address/country/category).

---

## 8. Adaptadores de entrada: Server Actions

La frontera de entrada para las mutaciones es el conjunto de **Server Actions** (`'use server'`). Su rol es exponer una función segura al cliente que, internamente, delega en el controller:

```ts
'use server'
import { serverProductController } from './serverProductController'

export const createUpdateProduct = async (formData: FormData) => serverProductController().createUpdateProduct(formData)
```

Responsabilidades típicas del controller server-side:

1. **Autenticación/autorización** con el `SessionProvider` inyectado (p. ej. verificar admin o que el usuario sea dueño de la orden).
2. **Validación** de entrada (Zod en `createUpdateProduct`).
3. **Delegación** al repositorio.
4. **Invalidación de caché** con `revalidatePath(...)` tras mutaciones.

Ejemplos de guards observados:

- `OrderController.getOrderById`: un usuario no-admin solo puede leer sus pedidos; el filtro por `userId` se aplica **en la consulta** (el repositorio recibe el alcance), no solo en la UI.
- `UserController`: exige `canManageUsers(session?.user.role)`.
- `ProductController`: `createUpdateProduct` y `deleteProductImage` exigen rol `admin`.
- `PaymentController`: `revalidatePath` tras verificar el pago.

---

## 9. Capa de presentación (Next.js App Router)

### Route groups y layouts

```mermaid
flowchart TD
    ROOT["app/layout.tsx (root)"]
    ROOT --> SHOP["(shop)/layout.tsx — TopMenu, Sidebar, Footer"]
    ROOT --> AUTH["auth/layout.tsx — solo sin sesión"]
    SHOP --> ADMIN["(shop)/admin/layout.tsx — solo admin"]
    SHOP --> CHECKOUT["(shop)/checkout/layout.tsx — requiere sesión"]
```

- **`(shop)`**: chrome de tienda (menú, sidebar, footer).
- **`auth`**: redirige a `/` si ya hay sesión.
- **`(shop)/admin`**: redirige si el rol no es `admin`.
- **`(shop)/checkout`**: exige sesión; si no la hay, redirige a `/auth/login?redirectTo=/checkout/address`.

> Excepción contradictoria: el patrón de guards se implementa tanto en **layouts** (navegación) como en **controllers** (datos). Esta doble red es intencional (defensa en profundidad): nunca se confía únicamente en la UI.

### Server vs Client Components

- **Server Components (por defecto):** páginas que leen datos del servidor (home, catálogo, detalle, admin, pedidos).
- **Client Components (`'use client'`):** interactivos o con estado/persistencia (`TopMenu`, `Sidebar`, `Pagination`, `ProductsInCart`, `OrderSummary`, `AddToCart`, `ProductForm`, `AddressForm`, `RegisterForm`, `LoginForm`, `PayPalButton`, `PlaceOrder`, `UsersTable`, `StockLabel`).

### Estrategias de datos

- **ISR:** `revalidate` por página (60 s catálogo, ~7 días producto).
- **Invalidación on-demand:** `revalidatePath` en controllers.
- **Páginas dinámicas:** admin y pedidos con `revalidate = 0`.

---

## 10. Estado del cliente

Zustand gestiona el estado efímero/persistente del navegador:

| Store             | Persistencia | Uso                                                     |
| ----------------- | ------------ | ------------------------------------------------------- |
| `useCartStore`    | localStorage | Carrito (ítems por `id + size`, totales con `TAX_RATE`) |
| `useAddressStore` | localStorage | Dirección capturada en el checkout                      |
| `useUIStore`      | —            | Apertura/cierre del sidebar                             |

Consideraciones de diseño:

- La **tasa de impuestos es única fuente de verdad** en el dominio (`TAX_RATE`), reutilizada por el store y por `calculateOrderTotals` del servidor.
- Se usa `useSyncExternalStore` para resolver hidratación de estado persistido sin _mismatch_.

---

## 11. Integraciones externas

| Integración | Punto de contacto                             | Configuración                                         |
| ----------- | --------------------------------------------- | ----------------------------------------------------- |
| PostgreSQL  | `shared/lib/prisma.ts` (adaptador `PrismaPg`) | `DATABASE_URL` + docker-compose                       |
| Prisma      | `prisma/schema.prisma`, `prisma.config.ts`    | `output` → `src/generated/prisma`                     |
| Cloudinary  | `products/infra/productRepository.ts`         | `CLOUDINARY_URL`                                      |
| PayPal REST | `payments/infra/paymentRepository.ts`         | `NEXT_PUBLIC_PAYPAL_CLIENT_ID`, `PAYPAL_SECRET`, URLs |
| PayPal JS   | `payments/ui/providers/Provider.tsx`          | `NEXT_PUBLIC_PAYPAL_CLIENT_ID`                        |
| NextAuth    | `auth.config.ts` (proxy), `auth.ts` (runtime) | `AUTH_SECRET`                                         |

Todas las integraciones están **aisladas en `infra`**, de modo que el dominio y la UI no conocen los SDK ni las APIs concretas.

---

## 12. Modelo de datos y acceso

- El **esquema Prisma** es la definición autoritativa del modelo (ver Documentación Técnica §7).
- El **cliente Prisma** es un singleton en `shared/lib/prisma.ts`, construido con el adaptador `PrismaPg`.
- El **acceso a datos** se encapsula siempre en los repositorios de cada módulo; ninguna página consulta Prisma directamente. La única excepción es el módulo de **seed**, que es un script de mantenimiento.
- El **dominio no conoce Prisma**: los enums y tipos que el dominio necesita (`Gender`, `Size`) se declaran en `products/domain/Product.ts` y se traducen en la capa de infraestructura (`products/infra/dto`, `products/infra/productMapper.ts`).
- NextAuth se organiza en dos piezas: `auth.config.ts` (configuración compartida, cargada también por el proxy) y `auth.ts` (instancia del runtime de Node con el provider `credentials`), que delega la consulta en `auth/infra/credentialsRepository.ts`.

### Transacciones

Dos flujos usan `prisma.$transaction`:

- **Pedido:** descontar stock, crear `Order`, `OrderItem` y `OrderAddress` de forma atómica, revirtiendo ante cualquier error (p. ej. stock insuficiente).
- **Producto:** alta/edición del producto junto con la creación de sus imágenes; si alguna subida a Cloudinary falla, la transacción se revierte.

---

## 13. Flujos principales

### 13.1 Catálogo y paginación

```mermaid
flowchart LR
    P["Page (RSC)"] -->|getPaginatedProductWithImages| A["productActions"]
    A --> SC["serverProductController"]
    SC --> RP["productRepository (Prisma)"]
    RP --> DB[(PostgreSQL)]
```

`take = 12` por página; `totalPages = ceil(total / take)`. La home y el catálogo por género comparten el flujo.

### 13.2 Autenticación

```mermaid
flowchart LR
    UI["LoginForm (client)"] --> SA["authenticate (Server Action)"]
    SA --> AC["serverAuthController"]
    AC --> AR["authRepository"]
    AR --> NEXTAUTH["signIn('credentials')"]
    NEXTAUTH --> AUTHORIZE["authorize(): credentialsRepository + bcrypt"]
```

El runtime de Node usa `src/auth.ts`, que instancia NextAuth con el provider `credentials`; el proxy (`src/proxy.ts`) carga `src/auth.config.ts`, que contiene únicamente la configuración compartida. El tipo de sesión y del token se amplía en `src/types/next-auth.d.ts`.

### 13.3 Alta/edición de producto (admin)

1. `ProductForm` (client) construye un `FormData` (campos + imágenes).
2. `createUpdateProduct` (Server Action) → `serverProductController` valida con Zod y delega.
3. `productRepository` ejecuta transacción: upsert de producto + subida de imágenes a Cloudinary.
4. El controller invoca `revalidatePath` sobre admin y tienda.

### 13.4 Pago

Descrito en detalle en la Documentación Técnica §11–§12. El `transactionId` se persiste antes de la captura y la orden se marca como pagada tras verificar `status === 'COMPLETED'` en PayPal.

---

## 14. Decisiones de diseño y trade-offs

| Decisión                                         | Motivo                                            | Trade-off / Nota                                     |
| ------------------------------------------------ | ------------------------------------------------- | ---------------------------------------------------- |
| Hexagonal sin capa de aplicación explícita       | Simplicidad; la orquestación cabe en controllers  | Los controllers hacen guard + delegación + caché     |
| Puertos en `infra` en vez de `domain` (algunos)  | Cohesión con el adaptador que los implementa      | Menor pureza académica, mayor pragmatismo            |
| Dominio sin ORM; DTO en `infra`                  | El dominio no depende de Prisma                   | Traducción explícita en el mapper                    |
| NextAuth con JWT (sin adaptador de sesión en BD) | Evita tabla de sesiones; integración simple       | El `role` se propaga en el token                     |
| Guards en layout **y** controller                | Defensa en profundidad                            | Duplicación parcial de responsabilidades             |
| Scoping en la consulta (pedidos)                 | Autorización a nivel de datos                     | El repositorio recibe el alcance `{ userId }`        |
| Sesión inyectada (`SessionProvider`)             | Guards verificables sin mockear NextAuth          | Un composition root por módulo                       |
| `revalidatePath` en controllers                  | Mantener coherencia de caché tras mutaciones      | Acopla el controller al router de Next.js            |
| Estado de carrito en cliente (Zustand persist)   | UX fluida sin llamadas de red                     | El carrito no existe en servidor hasta `placeOrder`  |
| Logger propio (`shared/lib/logger`)              | Un único formato de log con redacción de secretos | Exige usar el logger en todo el código de aplicación |
| React Compiler activado                          | Optimización automática de renders                | Requiere compatibilidad del ecosistema               |

---

## 15. Guía para extender el proyecto

### Añadir una nueva capacidad (dominio)

1. Crear `src/modules/<dominio>/` con `domain/`, `infra/`, `controller/` y (si aplica) `ui/`.
2. Definir tipos y reglas en `domain/` (sin dependencias de framework/ORM).
3. Declarar el **puerto** `i<Dominio>Repository` en `infra/`.
4. Implementar el **adaptador** `<dominio>Repository` (Prisma u otro). Si la forma del ORM difiere de la del dominio, añade un **DTO + mapper** en `infra/dto/` y tradúcelo en el borde.
5. Crear el controller como **función pura** que recibe el puerto (y el `SessionProvider` si necesita identidad) y, en paralelo, un **composition root** `server<Dominio>Controller()` que inyecta las implementaciones reales.
6. Exponer **Server Actions** en `<dominio>Actions.ts` (`'use server'`).
7. Exportar barrels (`index.ts`) en cada carpeta para imports limpios.
8. Añadir tests (`*.test.ts`) junto al módulo: inyecta puertos falsos, no mockees la base de datos.

### Añadir una página

1. Crear el archivo en `src/app/...` siguiendo el route group correspondiente.
2. Consumir datos vía Server Actions del módulo (no acceder a Prisma directamente).
3. Añadir `revalidate` si la página es cacheable.
4. Añadir el guard de rol/sesión en el layout más cercano si aplica.

### Añadir un campo al usuario o al producto

1. Editar `prisma/schema.prisma` y ejecutar `npx prisma migrate dev -n <nombre>`.
2. Actualizar el tipo de dominio y el DTO/mapper del adaptador.
3. Si el dato es sensible, no lo expongas en `session.user`: el token JWT viaja al cliente.
4. Verificar `revalidatePath` en controllers si cambia la forma de los datos cacheados.

---

## 16. Riesgos y limitaciones

Contraste de las invariantes de seguridad con los límites del diseño actual:

- **Autorización en dos niveles:** los guards de rol y de pertenencia se aplican en los controllers y, para los pedidos, también en la consulta (el repositorio recibe el alcance `{ userId }`). Los layouts cubren la navegación, pero nunca sustituyen al filtrado en el servidor.
- **Errores hacia el usuario:** las llamadas a servicios externos (PayPal, Cloudinary) registran el detalle técnico en el log y devuelven un mensaje genérico al cliente; el detalle queda solo en los logs del servidor.
- **Transacciones:** `prisma.$transaction` se usa en dos flujos (pedido y producto); el resto de escrituras son operaciones simples de una sola sentencia.
- **Caché:** `revalidatePath` se invoca desde los controllers, por lo que la invalidación depende de que toda mutación pase por ellos (Server Actions).
- **Token JWT:** el `role` viaja dentro del token; un cambio de rol solo surte efecto al renovar la sesión.

---

### Referencias cruzadas

- Detalles funcionales, variables de entorno y comandos: [`DOCUMENTACION-TECNICA.md`](./DOCUMENTACION-TECNICA.md)
- Inventario de páginas: [`PAGES.md`](./PAGES.md)
- Convenciones de trabajo: [`AGENTS.md`](../AGENTS.md)
- Guía de inicio rápido: [`README.md`](../README.md)
