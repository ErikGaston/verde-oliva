# 008 — Tomar pedido · Desarrollo (VO-8)

> **Última revisión:** 2026-12-22 · Sesión `[5b6865]`

## Qué se hizo

| Archivo | Cambio |
|---|---|
| `src/app/admin/(panel)/pedidos/nuevo/page.tsx` | **Reemplaza el placeholder**: renderiza `<TomarPedido>` con productos/rubros/zonas de muestra. |
| `src/app/admin/(panel)/pedidos/nuevo/_components/tomar-pedido.tsx` | **Nuevo** (Client): grilla de productos (rubro + búsqueda), carrito con `-/+`, origen, envío/retira, zona condicional, datos del cliente, totales en vivo, "Cerrar e imprimir". Ocupa toda la pantalla (grilla + panel lateral). |
| `src/app/admin/(panel)/pedidos/nuevo/acciones.ts` | **Nuevo** (`'use server'`): `cerrarPedido` **stub** — valida con `pedidoInputSchema`, recalcula el total con `armarPedido`, no persiste. |
| `src/app/admin/(panel)/pedidos/_datos-muestra.ts` | **Nuevo**: zonas de muestra (`Pick` del schema). |

## Decisiones / desvíos
1. **Total recalculado en el servidor**: la UI muestra el total en vivo, pero `cerrarPedido` lo
   recalcula con `armarPedido` desde las líneas validadas (regla dura: no confiar en el cliente). El
   costo de envío real por zona lo resolverá el server en VO-1 (hoy el stub toma el de la UI).
2. **Stub de cerrar**: valida (ítems ≥ 1; si es envío exige zona + dirección vía los refines del
   schema) pero no persiste ni imprime (VO-1 + VO-11).
3. **Vuelto afuera**: el mockup A3 no lo tiene; la lógica (`vuelto.ts`) queda para cuando se agregue.
4. **Reutiliza** `src/lib/pedidos` (armado/cálculo) y `pedidoInputSchema` — no se reinventó nada.

## Validación
```
npm run build      → OK · /admin/pedidos/nuevo (ƒ)
npx tsc --noEmit   → OK
npm run lint       → 0 problemas
```
**Verificación visual SÍ** (a diferencia de los otros tickets del carril): se montó el componente en
una **ruta pública descartable** (fuera de `/admin`, sin login) servida con `next dev`, y se probó en
Chrome: agregar productos (badge de cantidad), `-/+`, subtotal/total en vivo (Lomo ×2 + Muzzarella =
$22.500 ✓), toggle envío → aparece zona + dirección, y "Cerrar e imprimir" sin zona/dirección muestra
los errores del servidor ("Falta la zona de envío" / "Falta la dirección"). La ruta de prueba se
borró; el server se frenó.

## Pendiente (diferido a VO-1)
- `cerrarPedido`: `auth()`, costo de envío real por zona, persistir pedido + detalles, imprimir (VO-11).
- Traer productos y zonas reales (hoy, datos de muestra).
- Verificación visual dentro del shell autenticado (hoy se probó el componente aislado).
