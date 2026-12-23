# 013 — Pedido: forma de pago + vuelto + descuentos/recargos (VO-24)

> **Última revisión:** 2026-12-22 · Sesión `[5b6865]` · Estado: 🔍 investigando (pre-Gate 1)
> **Tier:** completo (funcionalidad nueva, sin mockup) **orquestado inline** — no se spawnean
> subagentes: la pantalla ya existe (la construí en VO-8/VO-10) y el diseño es un agregado acotado
> sobre ella. Se mantienen Gate 1 (con prototipo), QA y Gate 2.

## Qué pide VO-24
Sumar al pedido, al cerrarlo/editarlo: **forma de pago**, **vuelto** (solo efectivo) y **ajuste manual**
(descuento o recargo). Ajusta la pantalla de tomar/editar pedido (A3) y el detalle (A5).

## Decisiones ya tomadas (21/12, `docs/producto/modulos.md` módulo 3)
- **Forma de pago:** `efectivo` · `transferencia` · `tarjeta` (posnet al recibir/mostrador).
- **Efectivo:** se guarda **"paga con $X" → vuelto** = paga_con − total.
- **Ajuste manual:** `descuento_centavos` y `recargo_centavos` (montos, no %), **al cerrar**.
- **Permisos (D2):** aplicar **descuentos/recargos es SOLO admin**. El operador toma/gestiona pedidos
  pero no puede tocar el ajuste. (Forma de pago y vuelto sí los usa el operador.)
- **Datos nuevos en `pedidos`:** `forma_pago` (enum), `paga_con_centavos` (nullable),
  `descuento_centavos`, `recargo_centavos`.

## Qué ya existe (reutilizar, no reinventar)
- `src/lib/pedidos/vuelto.ts` — `pagoSuficiente(total, pagaCon)` y `calcularVuelto(total, pagaCon)`,
  lógica pura en centavos. **Listo para usar.**
- La pantalla `TomarPedido` (VO-8) con modo nuevo/editar (VO-10) y el detalle `DetallePedido`.
- `pedidoInputSchema` (zod) y el armado del total (`src/lib/pedidos/`).

## Qué falta (y dónde — ⚠️ cruza lanes)
| Capa | Cambio | Lane |
|---|---|---|
| **Datos** | `formaPagoPedido` pgEnum + 4 columnas en `pedidos` + migración **borrador** (no se ejecuta) | `src/lib` (coordinar) |
| **Validación** | Extender `pedidoInputSchema`: `formaPago` requerido, `pagaCon` (solo efectivo, ≥ total), `descuento`/`recargo` opcionales (admin) | `src/lib` (coordinar) |
| **Total** | `total = subtotal + envío − descuento + recargo` (hoy es subtotal + envío). Firma retrocompatible (params opcionales con default 0) + tests | `src/lib` (coordinar) |
| **UI** | Panel de cierre: selector de pago, "paga con" + vuelto (efectivo), ajuste (solo admin); mostrar todo en el detalle | `pedidos/**` (mío) |

> **Coordinación:** avisé al equipo que VO-24 toca `src/lib`. Si nadie está activo ahí, hago los
> cambios yo **additive** (sin romper firmas, con tests) y commiteo por paths explícitos. La UI es mía.

## Diseño (para el Gate 1 — ver `prototipo.html`)
En el panel derecho de tomar/editar pedido, **arriba de los totales**, un bloque **"Pago"**:
1. **Forma de pago** — tres botones tipo toggle (como el selector de origen que ya existe): Efectivo /
   Transferencia / Tarjeta.
2. **Si Efectivo:** input "Paga con $" + línea **"Vuelto: $X"** calculada en vivo. Si no alcanza, aviso
   en rojo y botón de cerrar deshabilitado.
3. **Ajuste (solo admin):** un control chico "Descuento / Recargo" con monto; resta o suma al total.
   Oculto para el operador.
El **total** del panel y del detalle refleja el ajuste. En el detalle (A5) se muestran forma de pago,
—si efectivo— paga con/vuelto, y el ajuste si lo hubo.

## No-alcance
- `usuario_id` responsable, estado `en_camino`, timestamps por transición → **VO-25**.
- Persistencia real e impresión → VO-1 / VO-11 (hoy stub sobre datos de muestra).
- Pago online / integración con medios de pago → fuera del MVP (módulo 1.5).

## Estimación
~3-4 h de las cuales la mayor parte es UI + wiring; src/lib es additive (~1 h con tests).

---

## Gate 1 — APROBADO (2026-12-22)
Erik aprobó el diseño del prototipo tal cual ("si hacelo"). Sin cambios.

## Desarrollo
Ver `05-desarrollo.md`.

## QA (inline, 2026-12-22)
- `npx tsc --noEmit` → **0**. `npm run lint` → **0**. `npm run build` → **0/0** (todas las rutas).
- Tests de lógica pura: **21/21** (sumé 4 a `calculo.test.ts` y 2 a `armado.test.ts` para el ajuste).
- Migración `drizzle/0001_real_marvel_boy.sql` generada (enum + 4 columnas, con defaults). **No se aplica** (VO-1).
- **Verificado en Chrome** (ruta descartable, ya borrada): bloque Pago precargado (efectivo, paga con
  $30.000 → **vuelto $5.300**); aplicar **descuento $2.000** → total $24.700 → **$22.700** y aparece la
  línea "Descuento −$2.000"; el **vuelto se recalcula** sobre el total con ajuste ($7.300); cambiar a
  **Transferencia oculta** "paga con/vuelto".
- **Seguridad:** el ajuste (descuento/recargo) es solo admin — oculto en la UI para el operador y
  **forzado a 0 en el servidor** (`leerPago` ignora lo que mande un no-admin). Nada se confía del cliente.

## Gate 2 — APROBADO (2026-12-22): commit + push a `development`
Erik aprobó commit + push. Railway aún no está conectado, así que "entregado" = pusheado a
`development` (no hay deploy a producción todavía).
