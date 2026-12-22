# 013 — Pedido: pago + vuelto + ajuste · Desarrollo (VO-24)

> **Última revisión:** 2026-12-22 · Sesión `[5b6865]`

## Qué se hizo

### Dominio (`src/lib`) — aditivo, retrocompatible
| Archivo | Cambio |
|---|---|
| `pedidos/calculo.ts` | `totalPedido` acepta `ajuste?: AjustePedido` (`descuento`/`recargo`): `total = subtotal + envío − descuento + recargo`, nunca negativo. Firma retrocompatible (3er parámetro opcional). |
| `pedidos/armado.ts` | `armarPedido` acepta `ajuste`; `PedidoArmado` incluye `descuentoCentavos`/`recargoCentavos`. |
| `validaciones/pedido.ts` | `formaPagoSchema` + campos en `pedidoInputSchema` (`formaPago`, `pagaConCentavos`, `descuentoCentavos`, `recargoCentavos`) + refines (paga con solo efectivo; no descuento y recargo juntos). |
| `db/schema.ts` | pgEnum `forma_pago_pedido` + 4 columnas en `pedidos` (con defaults). |
| `drizzle/0001_real_marvel_boy.sql` | Migración **borrador** (enum + columnas). No se aplica hasta VO-1. |
| `*.test.ts` | +4 tests de `totalPedido` (descuento, recargo, ambos con envío, clamp a 0) y +2 de `armarPedido`. |

> La lógica de vuelto (`pedidos/vuelto.ts`) ya existía ([6ecea9]); se reutiliza tal cual.

### UI (`pedidos/**`)
| Archivo | Cambio |
|---|---|
| `nuevo/_components/tomar-pedido.tsx` | Bloque **Pago**: toggle de forma de pago; en efectivo, "paga con" + **vuelto** en vivo (bloquea guardar si no alcanza); **ajuste manual solo admin** (descuento/recargo en monto). El total y los hidden inputs reflejan el pago. Nueva prop `esAdmin`. |
| `nuevo/acciones.ts` | `cerrarPedido`/`editarPedido` leen el pago (`leerPago`), **fuerzan el ajuste a 0 si no es admin** (`auth()`), y pasan el ajuste a `armarPedido`. |
| `nuevo/page.tsx` | `await auth()` → pasa `esAdmin`. |
| `[id]/editar/page.tsx` | Precarga el pago (centavos → pesos texto) y pasa `esAdmin`. |
| `_datos-muestra.ts` | `PedidoMuestra` suma los 4 campos; datos de muestra con casos (efectivo+vuelto, un descuento); `envioPedido` corregido (el total ya incluye ajuste). |
| `_presentacion.ts` | `FORMA_PAGO_LABEL`. |
| `_components/detalle-pedido.tsx` | Muestra forma de pago, —si efectivo— paga con/vuelto, y las líneas de descuento/recargo en los totales. |

## Decisiones / desvíos
1. **Ajuste solo admin, doble control**: oculto en la UI para el operador **y** forzado a 0 en el
   servidor (no se confía en el cliente). Decisión D2 del 21/12.
2. **Montos en pesos en la UI, centavos en el dominio**: el operador escribe pesos (`pesosACentavos`);
   todo lo que viaja y se calcula es centavos enteros.
3. **Un pedido no puede tener descuento y recargo a la vez** (refine en el schema + un único control de
   tipo en la UI).
4. **`totalPedido` retrocompatible**: 3er parámetro opcional, así VO-8/VO-9/VO-10 siguen llamándola igual.
5. **Vuelto sobre el total con ajuste**: si el admin aplica un descuento, el vuelto se recalcula solo.

## Pendiente (diferido)
- Persistir el pago (VO-1, migración lista) e imprimirlo en el ticket (VO-11).
- `en_camino` + usuario responsable + timestamps → VO-25.
