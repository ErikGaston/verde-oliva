# 009 — Pedidos: lista + detalle (admin) (VO-9)

> **Última revisión:** 2026-12-22 · Sesión `[5b6865]`

La pantalla donde el operador ve los pedidos del día y abre el detalle de cada uno. Diseño aprobado
(mockups A4 lista + A5 detalle). Enfoque ya aprobado del carril admin: datos de muestra, sin base
hasta VO-1.

## Encuadre
- **Ticket:** VO-9. Dep.: VO-8 ✅ (tomar pedido). Reemplaza el placeholder `/admin/pedidos`.
- **Prototipos:** [A4 lista](../../benchmark/mockups/diseno-final/admin-pedidos.html) ·
  [A5 detalle](../../benchmark/mockups/diseno-final/admin-pedido-detalle.html).

## Alcance (read-only)
- **Lista** `/admin/pedidos`: tabla con #, hora, cliente, entrega (envío+zona / retira), origen,
  total y badge de estado. Búsqueda (cliente o #) + filtros por **estado**, **entrega** y **origen**.
  Fila → detalle.
- **Detalle** `/admin/pedidos/[id]`: líneas del pedido (cantidad, precio c/u, subtotal), aclaración,
  subtotal/envío/total, datos del cliente y **stepper de estado** (en preparación → listo →
  entregado; o panel "cancelado"). Si el id no existe → 404.
- **No-alcance (es VO-10/VO-11):** cambiar estado, editar, cancelar, eliminar, reimprimir. En el
  detalle esos controles se muestran **deshabilitados** y rotulados ("llegan en VO-10/VO-11").
- **No-alcance (VO-1):** filtro por rango de fechas real y traer los pedidos de la base.

## Reutiliza (no reinventar)
- `EstadoPedido` + `puedeAvanzar`/`puedeCancelar`/`siguienteEstado` (`src/lib/pedidos/estado.ts`).
- `precioCorto` (`src/lib/dinero.ts`), `formatearFechaHoraCordoba` (`src/lib/fechas.ts`).
- Tipos de `pedidos`/`detalles_pedido` vía `$inferSelect` (los datos de muestra ya calzan con el schema).

## Técnico
- `pedidos/page.tsx` (Server, estático) → `<ListaPedidos>` (Client: búsqueda + filtros).
- `pedidos/[id]/page.tsx` (Server) → `pedidoMuestraPorId` → `<DetallePedido>` (presentacional) o 404.
- `pedidos/_datos-muestra.ts`: `PEDIDOS_MUESTRA` + helpers (subtotal/envío/hora).
- `pedidos/_presentacion.ts`: labels y badges de estado/origen (tokens, sin hex sueltos).

## Gate 1
Sin Gate 1 nuevo: mockups A4/A5 ya aprobados + enfoque stub ya aprobado para el carril. Feedback de
full-screen aplicado (lista y detalle ocupan todo).
