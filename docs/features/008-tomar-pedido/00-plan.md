# 008 — Tomar pedido (admin) (VO-8)

> **Última revisión:** 2026-12-22 · Sesión `[5b6865]`

La pantalla central del admin: el operador arma el pedido (productos + cantidades), elige origen y
entrega, carga datos del cliente y cierra. Diseño aprobado (mockup A3). Enfoque ya aprobado para el
carril admin: datos de muestra, persistencia en **stub** hasta VO-1.

## Encuadre
- **Ticket:** VO-8. Dep.: VO-5 ✅ (productos) + VO-7 ✅ (zonas). Reemplaza el placeholder
  `/admin/pedidos/nuevo`.
- **Prototipo:** [A3 tomar pedido](../../benchmark/mockups/diseno-final/admin.html).

## Alcance
- Selección de productos: grilla por rubro + búsqueda; tocar agrega al pedido (muestra cantidad).
- Pedido en curso: ítems con `-/+`, **origen** (mostrador/teléfono/whatsapp), **entrega**
  (envío/retira), **zona** (solo envío), datos del cliente (nombre, teléfono, dirección, nota).
- **Totales en vivo** en el cliente (subtotal + envío); el total "de verdad" lo **recalcula el
  servidor** al cerrar (nunca se confía en el cliente).
- **No-alcance:** persistir el pedido e imprimir los tickets (VO-11) → VO-1; **vuelto/pago** (no está
  en el mockup A3; la lógica existe en `src/lib/pedidos/vuelto.ts` para cuando se agregue).

## Reutiliza (no reinventar)
- `armarPedido` / `totalPedido` / `subtotalLinea` (`src/lib/pedidos`, [6ecea9]).
- `pedidoInputSchema` (con los refines envío→dirección+zona) (`src/lib/validaciones/pedido.ts`).
- `precioCorto` (`src/lib/dinero.ts`); `PRODUCTOS_MUESTRA`/`RUBROS_MUESTRA` (VO-5).

## Técnico
- `pedidos/nuevo/page.tsx` (Server) → `<TomarPedido>` (Client) con todo el estado del carrito.
- `pedidos/nuevo/acciones.ts` (`'use server'`): `cerrarPedido` **stub** — valida con `pedidoInputSchema`
  y calcula el total con `armarPedido`; no persiste. TODO (VO-1): `auth()`, costo de envío real por
  zona (server), persistir pedido+detalles, imprimir (VO-11).
- `pedidos/_datos-muestra.ts`: zonas de muestra.

## Gate 1
Sin Gate 1 nuevo: mockup A3 ya aprobado + enfoque stub ya aprobado para el carril. Erik confirmó
"seguí con VO-8". Feedback de full-screen aplicado (la pantalla ocupa todo).
