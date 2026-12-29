# VO-23 — Horarios + aviso "cerrado" en la cara pública

**Última revisión:** 2026-12-29 · Sesión [8d8703]

## Proceso: /feature compacto

Corrido en **compacto**: scope acotado, el orquestador codea inline sin subagentes, Gate 1 + QA. Sin
mockup (se diseñó el banner con los patrones públicos ya existentes).

## Alcance

- **Sí:**
  1. Dominio `src/lib/horarios.ts`: tipo `HorarioSemanal` + `estadoDeAtencion(horarios, cerradoHoy,
     ahora)` → ¿abierto/cerrado ahora?, título y detalle (próxima apertura / "Cerramos HH:MM"), **en
     zona Córdoba**. Maneja tramos que cruzan medianoche (ej. 20:00–00:30). Lógica pura con tests.
  2. Cara pública: banner **no bloqueante** en landing + menú cuando el local está cerrado (reacciona
     al horario **y** al toggle "cerrado hoy" de VO-22). El badge "Abierto/Cerrado" ahora se **calcula**
     en vez de ser un booleano fijo.
  3. Horario como **dato estructurado** en `config-local.ts` (reemplaza el `horarioTexto`/`abierto`
     fijos); el texto del horario en la landing se deriva con `textoHorario`.
- **No (todavía):** la **edición** de los 7 días desde el admin (follow-up); hoy el horario es dato de
  muestra y el único editable es el toggle "cerrado hoy" (VO-22). Persistencia real con VO-1.

## Gate 1 — ✅ aprobado por Erik (2026-12-22)

"Aprobar" sobre el alcance compacto (dominio + banner + horarios de muestra; edición admin de los 7
días como follow-up).

## Diseño

Banner no bloqueante (barra ámbar con punto + texto "Cerrado · Abrimos hoy 20:00" / "Cerrado hoy").
Avisa pero **deja seguir** viendo el menú y armando el pedido (regla del ticket). Tokens de
`globals.css` (amber/line/ink), sin agregar ninguno.

## Desarrollo

- `src/lib/horarios.ts` (+ `horarios.test.ts`, 7 casos: abierto nocturno, cola post-medianoche, cerrado
  al mediodía con próxima apertura, override "cerrado hoy", siempre-cerrado, `avisoCerrado`,
  `textoHorario`). Reutiliza `ZONA_LOCAL` de `fechas.ts`.
- `src/lib/config-local.ts`: `horarios` (estructura semanal de muestra) + `cerradoHoy` reemplazan a
  `horarioTexto`/`abierto`.
- `src/components/publico/estado-local.tsx` (**client**): `EstadoBadge` + `BannerCerrado`. El servidor calcula
  el estado al armar la página y viene en el HTML; después el cliente lo recalcula con la hora real del
  visitante vía `useSyncExternalStore`. *(29/12/2026: antes el servidor no lo mandaba y el aviso aparecía al
  hidratar, empujando la página.)*
- `src/components/publico/{landing,menu-publico}.tsx`: usan esos componentes para el badge y el banner.
- `src/app/page.tsx` y `src/app/menu/page.tsx`: pasan `horarios` + `cerradoHoy` (datos estáticos); el
  `horarioTexto` de la landing se deriva con `textoHorario` (puro). Las páginas quedan **estáticas**.
- `src/app/admin/(panel)/configuracion/_datos-muestra.ts`: usa `LOCAL.cerradoHoy` (antes `!abierto`).

**Decisión de almacenamiento (alineada con la sesión del doc de schema):** los horarios van como
**jsonb en la fila única de configuración** (no tabla aparte): un solo local, se lee entero, se edita
rara vez. La estructura `HorarioSemanal` serializa 1:1. `cerrado_hoy` es booleano aparte.

## QA

- `npx tsc --noEmit`: sin errores en mis áreas.
- `npm run lint`: limpio.
- `npm test`: **80 pasan** (incluye los 7 nuevos de `horarios`).
- `next build`: **Errors 0 | Warnings 0**.
- **Verificado en Chrome** (landing + menú): banner "Cerrado · Abrimos hoy 20:00", badge calculado,
  menú usable (no bloquea), sin warnings de hidratación en consola.
- **Pendiente:** datos reales con VO-1.

## Lección: `next build` no reemplaza a Chrome (y viceversa)

Primer intento: `export const dynamic = 'force-dynamic'` → rompía en runtime (incompatible con
`cacheComponents`) y `next build` **no lo detectaba** (Chrome en dev sí). Segundo intento:
`connection()` sin boundary de Suspense → ahí `next build` quedó **rojo** ("uncached runtime data
during prerendering" en `/`), que Chrome en dev no muestra (dev no prerenderiza `/`). Solución final:
cálculo **client-side** → build verde + prerender estático. **Antes de pushear: `next build`
completo _y_ verificación visual en Chrome; ninguno reemplaza al otro.**

## Gate 2 — publicar

Commit + push a `development`.

## Actualización 2026-12-29 — con datos reales

> Reemplaza lo que arriba figura como pendiente de VO-1.

Commit `09e0409`. Los 7 días se guardan en `configuracion.horarios` y la cara pública los lee en cada visita.
La jornada cambia a las 05:00, para que "Cerrado hoy" cubra también la madrugada.
