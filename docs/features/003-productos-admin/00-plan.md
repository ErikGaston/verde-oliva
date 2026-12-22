# 003 — Productos (ABM) del admin (VO-5)

> **Última revisión:** 2026-12-22 · Sesión `[5b6865]` · Estado: 🔍 en Gate 1

Plan consolidado. Diseño aprobado (mockups A6 lista + A7 form). **Sin DB** → datos de muestra y la
**persistencia queda en stub** hasta VO-1.

## 0. Encuadre
- **Ticket:** VO-5. Dep.: VO-4 (shell) ✅. Reemplaza el placeholder `/admin/productos`.
- **Qué es:** listado de productos + alta/edición/baja (ABM) + disponibilidad.
- **Prototipos:** [A6 lista](../../benchmark/mockups/diseno-final/admin-productos.html) ·
  [A7 form](../../benchmark/mockups/diseno-final/admin-producto-form.html).

## 2. PRD (acotado)
- **Usuario:** admin (Gabi), desde la POS.
- **Alcance:** lista con búsqueda + filtro por rubro; alta/edición en un form; marcar disponible;
  eliminar. Validación con el **Zod ya existente** (`src/lib/validaciones/producto.ts`).
- **No-alcance:** persistencia real (necesita VO-1); **aumento por rubro** (VO-6, link a su pantalla);
  rubros como entidad (VO-21 — acá el rubro es el campo `categoria` del schema).

### Criterios de aceptación
1. La lista muestra productos (muestra) con nombre, rubro, precio (`precioCorto`) y disponibilidad;
   los no disponibles se ven atenuados.
2. Buscar por nombre y filtrar por rubro funciona en vivo (cliente).
3. "Nuevo producto" abre el form vacío; el ícono de editar abre el form con los datos del producto.
4. El form valida con `productoInputSchema` (nombre obligatorio, precio > 0) y muestra errores por campo.
5. **Sin DB:** Guardar/Eliminar **validan** y muestran un aviso claro de que se persistirá al conectar
   la base (VO-1); no rompen ni mienten que guardaron.

## 3. UX/UI
- A6 lista + A7 form, tokens centralizados. Toggle de disponible: en el **form** (fuente de verdad);
  en la **lista** se muestra como badge (Sí/No) — sin simular guardado que no ocurre.
- Precio: se escribe en pesos ("6.800"); se convierte a centavos con `pesosACentavos` (`src/lib/dinero.ts`).
- Estados del form: normal, foco, error por campo, enviando. Estado vacío de la lista si no hay productos.

## 4. Plan técnico
### Rutas / archivos (en `src/app/admin/(panel)/productos/`)
1. `page.tsx` (Server): trae productos de muestra, renderiza `<ListaProductos>` (Client: búsqueda +
   filtro) + header con "Nuevo producto" y "Aumento por rubro" (link a VO-6, placeholder por ahora).
2. `_components/lista-productos.tsx` (Client): búsqueda/filtro en vivo sobre los datos recibidos.
3. `nuevo/page.tsx` y `[id]/page.tsx` (Server): renderizan `<FormProducto>` (alta vs edición con
   datos de muestra por id).
4. `_components/form-producto.tsx` (Client): form con `useActionState`, campos del A7, toggle; usa
   `productoInputSchema` para el shape.
5. `acciones.ts` (`'use server'`): `guardarProducto` y `eliminarProducto` — **stubs**: validan con Zod
   y devuelven `{ ok:false, pendiente:true }` con aviso "se guarda al conectar la base (VO-1)".
6. `_datos-muestra.ts`: productos de muestra tipados contra `productos` del schema; lista de rubros.

### Reutiliza (no reinventar)
- `src/lib/validaciones/producto.ts` (`productoInputSchema`, `ProductoInput`).
- `src/lib/dinero.ts` (`precioCorto`, `pesosACentavos`).

### Seguridad / datos
- Sin cambios de schema. Las Server Actions (aunque stub) **llamarán `auth()`** cuando persistan de
  verdad; por ahora validan input. Sin tocar `src/lib/**` (carril del peer).

### Pruebas
- `tsc` + `lint` + `build`. (El render queda a verificar en navegador cuando VO-1 permita loguearse:
  la lista y el form están detrás de `/admin`, protegido.)
- **Diferido a VO-1:** persistencia real (CRUD contra la base) y verificación visual autenticada.

### Riesgos
- Construir CRUD sin base deja la persistencia en stub: al llegar VO-1 hay que enganchar las actions a
  la data layer (tarea acotada). Es el costo de adelantar UI sin DB (decisión de Erik del 22/12).

## Gate 1 — aprobado (2026-12-22)
Erik aprobó **lista + form con persistencia en stub**. Desarrollo en `05-desarrollo.md`.
