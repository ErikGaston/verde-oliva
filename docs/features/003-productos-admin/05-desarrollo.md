# 003 — Productos (ABM) del admin · Desarrollo (VO-5)

> **Última revisión:** 2026-12-22 · Sesión `[5b6865]` · Gate 1 aprobado (lista + form, persistencia en stub).

## Qué se hizo

| Archivo | Cambio |
|---|---|
| `src/app/admin/(panel)/productos/page.tsx` | **Reemplaza el placeholder**: lista real (header con contador, "Aumento por rubro" y "Nuevo producto") + `<ListaProductos>`. |
| `src/app/admin/(panel)/productos/_components/lista-productos.tsx` | **Nuevo** (Client): búsqueda por nombre + filtro por rubro en vivo, tabla (precio con `precioCorto`, badge de disponibilidad, atenuado si no disponible), link de editar por fila, estado vacío. |
| `src/app/admin/(panel)/productos/_components/form-producto.tsx` | **Nuevo** (Client): form de alta/edición (A7) con `useActionState`; nombre, rubro (select), precio ($), descripción, toggle disponible; errores por campo; botón Eliminar (solo edición) vía `form=` para no anidar formularios. |
| `src/app/admin/(panel)/productos/acciones.ts` | **Nuevo** (`'use server'`): `guardarProducto` y `eliminarProducto`. **Stubs**: validan con `productoInputSchema` y devuelven `pendiente` (sin DB no persisten). |
| `src/app/admin/(panel)/productos/nuevo/page.tsx` | **Nuevo**: form de alta. |
| `src/app/admin/(panel)/productos/[id]/page.tsx` | **Nuevo**: form de edición (producto de muestra por id; `notFound()` si no existe). |
| `src/app/admin/(panel)/productos/aumento/page.tsx` | **Nuevo**: placeholder de "Aumento por rubro" (VO-6; la lógica ya existe en `src/lib`). |
| `src/app/admin/(panel)/productos/_datos-muestra.ts` | **Nuevo**: productos de muestra (`Pick` del schema real) + rubros. |
| `src/app/globals.css` | Token nuevo `--color-terra` (botón Eliminar del A7). |

## Decisiones / desvíos

1. **Persistencia en stub** (Gate 1): sin DB, `guardarProducto`/`eliminarProducto` validan el input
   pero no escriben; devuelven `pendiente` con aviso claro en la UI. TODO marcado para VO-1:
   `auth()` + insert/update/delete reales.
2. **Rubro = `categoria`**: el "rubro" del diseño es el campo `categoria` del schema. Rubros como
   entidad propia es VO-21; no se adelanta.
3. **Eliminar sin anidar forms**: botón con atributo `form="form-eliminar"` apuntando a un `<form>`
   hermano oculto, para separarlo del form de guardar sin anidar (HTML inválido).
4. **Reutilización**: `productoInputSchema` (`src/lib/validaciones/producto.ts`), `precioCorto` y
   `pesosACentavos` (`src/lib/dinero.ts`). No se tocó `src/lib/**` (carril de otra sesión).

## Validación (sin DB)
```
npm run build      → OK · /admin/productos (ƒ), /[id] (◐ PPR), /nuevo (ƒ), /aumento (ƒ)
npx tsc --noEmit   → OK
npm run lint       → 0 problemas
```
**No se verificó en navegador**: todo `/admin/**` está detrás del proxy; sin usuario sembrado (VO-1)
no hay sesión para llegar a la pantalla. Queda a confirmar visualmente cuando VO-1 habilite el login.

## Pendiente (diferido a VO-1)
- Enganchar las Server Actions a la capa de datos (crear/editar/eliminar reales) con `auth()`.
- Traer la lista de productos desde la base (hoy son datos de muestra).
- Verificación visual autenticada de lista y form.
- La búsqueda/filtro hoy es en cliente sobre los datos recibidos; con muchos productos se evaluará
  mover el filtro al servidor.
