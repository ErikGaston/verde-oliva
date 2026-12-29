# VO-12 — Reportes de ventas

**Última revisión:** 2026-12-29 · Sesión [8d8703]

## Proceso: /feature compacto

Corrido en **compacto** (tier formalizado en la skill `feature`): mockup **A10** ya aprobado
(`docs/benchmark/mockups/diseno-final/admin-reporte.html`), scope acotado, el orquestador codea inline
sin spawnear subagentes, manteniendo Gate 1 + QA.

## Alcance

- **Sí:** pantalla `/admin/reportes` — selector de rango de fechas (desde/hasta + atajos Hoy / Este
  mes / Mes pasado), tres totales (total vendido, cantidad de pedidos con envío/retira, ticket
  promedio), barras de ventas por día y tabla de pedidos del período. Todo recalculado en el cliente
  al cambiar el rango.
- **No (todavía):** datos reales (usa `_datos-muestra.ts` hasta VO-1/VO-9) y la **exportación** (botón
  presente pero stub con aviso; el export a Excel es VO-28/VO-31).

## Diseño

Mockup aprobado **A10**. Tokens de `globals.css` (olive/surface/line/muted/cream), sin agregar ninguno.

## Gate 1 — ✅ aprobado por Erik (2026-12-22)

"si continua" sobre la propuesta de tomar VO-12 en compacto con el mockup A10.

## Desarrollo

Todo en `src/app/admin/(panel)/reportes/**` (carril propio, acordado con [5b6865], que tomó
`pedidos/**`):
- `page.tsx` — Server Component: header + `<PanelReportes>` con datos de muestra.
- `_components/panel-reportes.tsx` — Client Component: estado del rango, atajos, filtra y recalcula.
- `_datos-muestra.ts` — `PEDIDOS_MUESTRA` (diciembre 2026, con un cancelado para verificar que no cuenta).

Reutiliza `src/lib/reportes/ventas.ts` (`totalVendido`/`cantidadVendidos`/`ticketPromedio`),
`src/lib/fechas.ts` (`diaCordoba` para filtrar/agrupar, `precioCorto` de `dinero.ts`). Un cancelado
no suma al total ni al ticket (regla de `flujos.md`), verificado con los datos de muestra.

**Adición de dominio:** se agregó `diaCordoba(d): 'yyyy-mm-dd'` a `src/lib/fechas.ts` (+ test) para
agrupar por día local sin caer en UTC.

## QA

- `npx tsc --noEmit`: sin errores en `reportes`/`fechas`.
- `npm run lint`: limpio.
- `npm test`: 67 pasan (incluye el nuevo de `diaCordoba`).
- `next build`: **Errors 0 | Warnings 0**.
- **Pendiente de VO-1/VO-9:** datos reales y QA funcional (entrar al admin requiere sesión + pedidos reales).

## Gate 2 — publicar

Commit + push a `development` (directiva de Erik de no frenar; datos reales pend. VO-1/VO-9).

## Actualización 2026-12-29 — con datos reales

> Reemplaza lo que arriba figura como pendiente de VO-1.

Commit `81e83af`. Lee los pedidos con `src/lib/db/reportes.ts`; el rango va en la URL (`?desde&hasta`), así
el servidor calcula y la pantalla no recibe los pedidos. Export `.xlsx` real en `/admin/reportes/export`
(route handler con `auth()` + rol admin). Cuenta por día calendario de Córdoba.
