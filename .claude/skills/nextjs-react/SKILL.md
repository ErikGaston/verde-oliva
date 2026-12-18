---
name: nextjs-react
description: Convenciones y patrones para el código de Verde Oliva (Next.js App Router, React, TypeScript estricto, Tailwind, desplegado en Railway). Usala SIEMPRE que se toque código de la app: crear o refactorizar componentes y páginas (landing, catálogo, flujo de pedido, panel admin), decidir Server vs Client Component, rutas y route handlers, Server Actions y formularios, data fetching y mutaciones, auth con Auth.js, caching y revalidación, manejo de errores, metadata/SEO, rendimiento. También antes de commitear cambios (checklist tsc + lint + build). No la uses para el modelo de datos puro (esa es `datos-drizzle`).
---

# Next.js + React en Verde Oliva

App Next.js (App Router) + React + TypeScript estricto + Tailwind, desplegada en Railway. Una sola app
sirve dos zonas: **pública** (sin login) y **admin** (con Auth.js).

> Las versiones exactas salen de `package.json` cuando la app esté scaffoldeada. No cites una versión
> de memoria: leé el `package.json` real.

## Las dos zonas

| Zona | Rutas | Acceso | Regla clave |
|---|---|---|---|
| Pública | `/`, `/menu`, … | Sin login | **No escribe en la base**: arma el pedido y lo manda por WhatsApp (deep link). Sanitizar lo que va en el link |
| Admin | `/admin/**` | Auth.js | Cada route handler y Server Action verifica la sesión en el servidor |

Esconder un link **no** es seguridad. Un endpoint de admin sin chequeo de sesión es accesible aunque
no haya botón que lleve a él.

## Server vs Client Components

- **Server Component por defecto.** Son los que leen datos (vía la capa de `datos-drizzle`) y arman el
  HTML. El connection string y los secretos viven acá, nunca viajan al cliente.
- **Client Component (`"use client"`) solo donde hay interacción real**: carrito, formularios con
  estado, filtros en vivo. Mantenelos en las hojas del árbol, no arriba de todo.
- Nada de traer el ORM ni secretos a un Client Component.

## Mutaciones

- **Server Actions** para las mutaciones del **admin** (crear/editar producto, cargar un pedido,
  cambiar su estado). Es el patrón oficial de App Router para mutar. Validan el input **dentro** de la
  action con **Zod** (no confíes en la validación del cliente), y devuelven estado de error para
  mostrar con **`useActionState`** (React 19; antes `useFormState`) por campo.
- **Seguridad crítica de las Server Actions** (no obvio): una Server Action compila a un **endpoint
  POST con un ID**, y Next **no** le adjunta la sesión de la página. Cualquiera con ese ID puede
  llamarla con los argumentos que quiera. Por eso **toda action del admin (y todo route handler del
  admin) llama a `auth()` adentro y corta si no hay sesión** — el único lugar donde esto se garantiza
  es dentro de la propia action. Esconder el botón no sirve.
- Las rutas **públicas no persisten** el pedido: arman el pedido en el cliente y al confirmar abren
  **WhatsApp** con el mensaje (deep link `https://wa.me/...?text=...`). Sanitizar y encodear lo que va
  en el link; no hay Server Action que escriba en la base del lado público.
- Route Handlers (`app/**/route.ts`) para webhooks o integraciones si hiciera falta; devolver 401/403
  (no redirect) cuando falta sesión.
- Después de mutar, revalidá lo que corresponda (`revalidatePath` / `revalidateTag`).

## Datos

- El fetching va en Server Components o Server Actions, usando la capa de **`datos-drizzle`**. No armes
  queries sueltas en los componentes: pasá por las funciones del data layer.
- `cache`/revalidación consciente: el menú se puede cachear; el listado de pedidos del admin no.

## Convenciones

- TypeScript estricto, **sin `any`**.
- Tailwind con tokens centralizados; sin hex sueltos (ver skill `ui-ux`).
- Textos visibles en **español rioplatense**.
- Fechas: zona `America/Argentina/Cordoba`. Nunca `toISOString()` para calcular «hoy».
- Dinero en centavos (ver `datos-drizzle`); el formateo a pesos se hace en la vista.
- Cada ruta con sus estados: `loading.tsx`, `error.tsx`, y estado vacío en las listas.

## Antes de commitear

```bash
npx tsc --noEmit
npm run lint
npm run build
```

Si algo falla, se reporta con el output. Separar errores nuevos de los preexistentes.

## Rendimiento (parte pública)

La landing y el menú los ve el cliente desde el celular con datos móviles. Cuidar LCP (imágenes de
productos optimizadas con `next/image`), no mandar JS de más al cliente (Server Components), y evitar
que el carrito recargue toda la página.
