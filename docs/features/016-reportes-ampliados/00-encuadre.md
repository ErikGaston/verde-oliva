# 016 — Reportes ampliados (VO-28)

> **Última revisión:** 2026-12-23 · Sesión `[5b6865]` · Tier **compacto** (extiende A10/VO-12)

## Qué se pide
Sobre la pantalla de reportes ya existente (VO-12, mockup A10: rango de fechas + 3 totales + barras por
día + tabla), sumar cortes de análisis para que Gabi lea el negocio de un vistazo:

1. **% de cancelados** — sobre el total de pedidos del rango.
2. **Top de productos** — qué se vende más.
3. **Ventas por rubro** — pizzas vs lomos vs empanadas…
4. **Ventas por origen** — WhatsApp / mostrador / teléfono.
5. **Ventas por zona** — qué zonas de envío facturan más.
6. **Pedidos por hora (horas pico)** — a qué hora entra el laburo.

El **ticket promedio** ya existe (VO-12), no se rehace.

## Alcance
- **Sí:** las 6 vistas nuevas, como lógica pura con test + secciones en la pantalla de reportes,
  sobre **datos de muestra** (hasta VO-1). Todas respetan el rango de fechas y los presets ya
  existentes (Hoy / Este mes / Mes pasado / custom).
- **No:** persistencia ni export real (siguen pend. VO-1); edición; comparativas entre períodos;
  gráficos de librería (se dibuja con barras CSS como ya hace "Ventas por día", liviano para el i5 viejo).

## Decisiones de diseño (defaults, sin preguntar — hay default razonable)
- **Un pedido cancelado no factura** (regla ya vigente en `ventas.ts`): todos los cortes de plata
  excluyen cancelados. El único que los usa es **% cancelados** (los cuenta en el denominador).
- **Top productos** se rankea por **cantidad de unidades** (qué sale más), con el monto al lado.
- **Horas pico** cuenta **cantidad de pedidos** por hora del día (zona Córdoba), no plata.
- **Desglose por dimensión** (rubro / origen / zona) en **una sola tarjeta con selector** (segmented
  Rubro | Origen | Zona), no tres tarjetas: más limpio en 1366×768 y táctil. Zona solo aplica a envíos.
- "Rubro" = el campo **`categoria`** del producto (así se llama en el schema).

## Datos y modelo
- **No toca el schema ni genera migración.** Lee datos que ya existen: `pedidos.origen`, las líneas
  del pedido (`detalles`), la `categoria` del producto y la zona del envío.
- Enriquece **solo** `reportes/_datos-muestra.ts` (zona disjunta de la de pedidos del peer): cada
  `PedidoReporteMuestra` suma `origen`, `zonaNombre` y `detalles[]` (nombre, categoría, cantidad,
  subtotal). *(Nota VO-1: en la base, la categoría por línea sale del join con `productos`; si se
  quiere congelar histórico habría que snapshotearla — queda anotado, no se resuelve acá.)*
- Lógica pura nueva en `src/lib/reportes/ventas.ts` (+ tests): `porcentajeCancelados`, `topProductos`,
  `ventasPorRubro`, `ventasPorOrigen`, `ventasPorZona`, `pedidosPorHora`. Helper `horaCordoba` en
  `fechas.ts` (hora 0-23 en zona local, con guarda del "24" de medianoche).

## Archivos (todos en el carril de reportes, disjunto del peer)
- `src/lib/reportes/ventas.ts` + `ventas.test.ts`
- `src/lib/fechas.ts` (+ `horaCordoba`, aditivo)
- `src/app/admin/(panel)/reportes/_datos-muestra.ts` (enriquecer)
- `src/app/admin/(panel)/reportes/_components/panel-reportes.tsx` (secciones nuevas)

## Estimación
~1 día de desarrollo (lógica + tests + UI). Sin bloqueos de terceros (datos de muestra).

---

## Gate 1 — APROBADO (2026-12-23)
Erik: "Aprobar y construir". Sin cambios sobre el prototipo (4 tarjetas con % cancelados, horas pico,
top productos, desglose Rubro/Origen/Zona con selector).

## Desarrollo + QA
Ver `05-desarrollo.md`. tsc/lint/build **0**, suite **106/106**, verificado en Chrome. Se arregló de
paso un bug pre-existente de VO-12 (las barras de "Ventas por día" no renderizaban).

## Gate 2 — commit + push a `development` (2026-12-23)
Entregado bajo "directamente con /feature". Pusheado a `development`.
