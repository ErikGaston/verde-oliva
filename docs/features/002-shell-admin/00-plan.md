# 002 — Shell del admin + Inicio (VO-4)

> **Última revisión:** 2026-12-21 · Sesión `[5b6865]` · Estado: 🔍 en Gate 1

Plan consolidado (encuadre + PRD + UX + técnico). Diseño aprobado (mockup A2), feature de UI sin DB.

## 0. Encuadre
- **Ticket:** VO-4. Dep.: VO-3 (login) ✅ desarrollado. **Sin DB** → datos de muestra.
- **Qué es:** el **shell** reutilizable del admin (rail de navegación táctil 1366×768) + la pantalla
  **Inicio** (`/admin`: stats del día, accesos, últimos pedidos).
- **Prototipo aprobado:** [`admin-home.html`](../../benchmark/mockups/diseno-final/admin-home.html) (A2).

## 2. PRD (acotado)
- **Usuario:** Gabi/operadores en la POS táctil.
- **Alcance:** rail de navegación (logo, items, usuario + Salir) como **layout** de `/admin/**`; home
  con 3 stats, 4 accesos y tabla de últimos pedidos (datos de muestra); resaltado del item activo.
- **No-alcance:** el contenido real de las otras pantallas (Pedidos VO-9, Productos VO-5, Zonas VO-7,
  Reportes VO-12, Tomar pedido VO-8); el enganche de los stats a datos reales (necesita VO-1 + pedidos).

### Criterios de aceptación
1. Toda ruta `/admin/**` muestra el rail con el item activo resaltado (según la ruta actual).
2. La home muestra stats, accesos y últimos pedidos con **datos de muestra claramente marcados**.
3. "Salir" cierra la sesión y vuelve a `/admin/login`.
4. El saludo usa el **nombre de la sesión**; la fecha se calcula en `America/Argentina/Cordoba`
   (nunca `toISOString()`).
5. Táctil: targets ≥48px, sin depender de hover para funcionar (el hover sólo decora).

## 3. UX/UI
- **Prototipo A2.** Rail `olive-800` 216px + main `#f1ece1`. Tokens centralizados (sin hex sueltos).
  El token `--color-*` que falte (p.ej. `amber` para "En preparación", el fondo `#f1ece1`) se agrega a
  `globals.css`, no se mete hex suelto en el componente.
- **Estados:** item activo (fondo cream) vs inactivo (hover sutil); la tabla de últimos pedidos con
  estado vacío cuando no haya datos (en el MVP con muestra siempre hay).
- **Decisión para el Gate 1:** ¿los ítems del rail que apuntan a pantallas aún no construidas van a
  **páginas placeholder** ("En construcción · VO-N") para que la navegación funcione, o quedan como
  links que dan 404 hasta su ticket? **Recomiendo placeholders** (shell navegable y demostrable ya;
  cada ticket posterior reemplaza su placeholder). Son mi carril (`src/app/admin/**`), no colisiona.

## 4. Plan técnico
### Tareas
1. **`src/app/admin/layout.tsx`:** pasa de stub a **shell**. Server Component: `auth()` para el nombre/rol
   → renderiza `<RailAdmin nombre rol />` + `<main>{children}</main>`.
2. **`src/app/admin/_components/rail-admin.tsx` (Client):** navegación con `usePathname` para el item
   activo; items (Inicio, Tomar pedido, Pedidos, Productos, Zonas, Reportes) + chip de usuario con
   **Salir** (server action `signOut`, importada de un `actions.ts`).
3. **`src/app/admin/page.tsx`:** home real: header (saludo + fecha en zona Córdoba + "Tomar pedido"),
   3 stats, 4 accesos, tabla de últimos pedidos. **Datos de muestra** en un módulo aparte
   (`_datos-muestra.ts`) marcado como provisorio hasta el enganche a DB, **tipado contra el schema real
   de `pedidos`** (`src/lib/db/schema`) para que al enganchar en VO-9 no haya que rehacerlo.
   **Reutiliza `src/lib/dinero.ts`** (`precioCorto`/`centavosAPesos`) para formatear plata — no se
   reinventa el formateo (lo confirmó la sesión [6ecea9], dueña de `src/lib`). Importar, no modificar.
4. **Placeholders** (si Gate 1 lo aprueba): `src/app/admin/{pedidos,pedidos/nuevo,productos,zonas,reportes}/page.tsx`
   mínimos ("En construcción · VO-N") dentro del shell.
5. **Tokens:** agregar a `globals.css` lo que falte (`--color-amber`, fondo del main) sin hex sueltos.
6. **Helper de fecha** en zona `America/Argentina/Cordoba` (sin tocar `src/lib` del peer: va en
   `src/app/admin/_lib` o inline con `Intl.DateTimeFormat('es-AR',{timeZone:...})`).

### Seguridad / datos
- Sin cambios de schema. `auth()` server-side (ya protegido por `proxy.ts`). Sin tocar `src/lib/**`.

### Pruebas
- `tsc` + `lint` + `build`. Verificación visual en Chrome (con `AUTH_SECRET` temporal; la home lee
  sesión, así que necesita el secret para `next dev`).
- **Diferido a VO-1:** stats/últimos pedidos con datos reales.

### Riesgos
- `cacheComponents` (Next 16): `auth()` en layout/home fuerza render dinámico; se resuelve siguiendo el
  patrón del `admin/page.tsx` actual (que ya buildea) y verificando con `build`.
- No colisión con el peer: sólo `src/app/admin/**` y `globals.css` (tokens). Si tocara `globals.css` y
  el peer también, coordinar; es improbable (su carril es `src/lib`).

## Gate 1
Pendiente. Decisión abierta: placeholders de navegación (recomendado sí).
