# 009 — Pedidos: lista + detalle · Desarrollo (VO-9)

> **Última revisión:** 2026-12-22 · Sesión `[5b6865]`

## Qué se hizo

| Archivo | Cambio |
|---|---|
| `src/app/admin/(panel)/pedidos/page.tsx` | **Reemplaza el placeholder**: página estática que pasa `PEDIDOS_MUESTRA` + la fecha a `<ListaPedidos>`. |
| `src/app/admin/(panel)/pedidos/_components/lista-pedidos.tsx` | **Nuevo** (Client): tabla full-width + búsqueda (cliente/#) + filtros por estado, entrega y origen. Fila → `/admin/pedidos/[id]`. |
| `src/app/admin/(panel)/pedidos/[id]/page.tsx` | **Nuevo** (Server): `pedidoMuestraPorId(Number(id))`, 404 si no existe, renderiza `<DetallePedido>`. |
| `src/app/admin/(panel)/pedidos/_components/detalle-pedido.tsx` | **Nuevo** (presentacional): líneas, aclaración, subtotal/envío/total, cliente y stepper de estado. |
| `src/app/admin/(panel)/pedidos/_datos-muestra.ts` | **Ampliado**: `PEDIDOS_MUESTRA` (6 pedidos con detalles) + `pedidoMuestraPorId`, `subtotalPedido`, `envioPedido`, `horaCorta`, `zonaMuestraPorId`. |
| `src/app/admin/(panel)/pedidos/_presentacion.ts` | **Nuevo**: labels + clases de badge por estado/origen (tokens de diseño). |

## Decisiones / desvíos
1. **Read-only de verdad**: cambiar estado, editar, cancelar, eliminar y reimprimir son VO-10/VO-11.
   En el detalle se muestran **deshabilitados** con una nota, para que la pantalla sea fiel al mockup
   sin adelantar lógica de otro ticket. El quick-action de la fila (mockup A4) también queda para VO-10.
2. **Totales coherentes en la muestra**: cada `totalCentavos` = suma de líneas + envío de su zona;
   el detalle muestra subtotal/envío/total derivados (`subtotalPedido` / `envioPedido`), no un número suelto.
3. **No se tocó `fechas.ts`** (lane de otra sesión): para la hora "HH:mm" se reusa
   `formatearFechaHoraCordoba` tomando la parte de hora (`horaCorta`), sin agregar función nueva ahí.
4. **Página de lista estática**: se evita `new Date()` en render (rompe el prerender con
   cacheComponents); la fecha del encabezado sale de la propia muestra. El detalle es dinámico por `[id]`.
5. **Detalle extraído a componente** (`DetallePedido`): la página hace el fetch/404 y el componente
   presenta — así se pudo verificar en Chrome montándolo aislado.

## Validación
```
npm run build      → OK · /admin/pedidos (ƒ) · /admin/pedidos/[id] (◐)
npx tsc --noEmit   → OK
npm run lint       → 0 problemas
```
**Verificación visual SÍ** (ruta pública descartable, ya borrada; server frenado): lista con los 6
pedidos y totales correctos; filtro por estado ("En prep." → 1 de 6); detalle #1042 fiel al A5
(Lomo a caballo ×2 + Muzzarella = subtotal $23.500 + envío Mi Valle Golf $1.200 = **$24.700**); rama
"cancelado" #1039 (panel terra, sin stepper ni acciones, retira sin dirección). Campos nulos
(Mostrador sin cliente, retira sin zona/dirección) se renderizan bien.

## Pendiente (diferido)
- Cambiar estado / editar / cancelar / eliminar (VO-10) e imprimir (VO-11).
- Traer los pedidos reales y el filtro por rango de fechas (VO-1).
- Verificación dentro del shell autenticado (hoy se probó el componente aislado).
