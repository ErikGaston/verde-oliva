# VO-31 — Reporte de horas mensual (RRHH)

**Última revisión:** 2026-12-23 · Sesión [ce3654]

Tercer ticket de la Fase 1.c (RRHH, módulo 11.3). Reporte de horas trabajadas por empleado para la
liquidación del mes, sobre las marcas de fichaje (VO-30). Funcionalidad nueva → `/feature` + Gate 1.

## Gate 1 — aprobado por Erik (23/12/2026)

- Pantalla admin **`/admin/horas`** (protegida por Auth.js, dentro de `/admin`): navegador de mes
  (‹ mes ›, atajo *Este mes*). Por empleado: **total de horas del mes** (lo que liquida Gabi, D8) +
  **detalle por día** expandible (día, entrada–salida, horas).
- Botón **"Exportar a Excel (.xlsx)"** (D9) — en **stub** hasta VO-1, como el export de ventas.
- **Dominio nuevo** `src/lib/rrhh/reporte-horas.ts` con tests: reusa `derivarJornadas` (VO-30),
  agrupa por empleado y por día en zona Córdoba. **No toca `schema.ts`** (lee fichajes).
- **Link del rail "Horas"** (solo-admin): lo agrega la sesión del shell (coordinado).
- Límites: sin base, datos de muestra + export stub; no verificable en Chrome (admin), el dominio sí
  con tests.

## Qué se construyó

- `src/lib/rrhh/reporte-horas.ts` (+ `.test.ts`, 6 tests): `reporteDeHoras` (filtra el mes, agrupa por
  empleado y por día, arma jornadas sobre todas las marcas del mes para que un **turno que cruza
  medianoche** quede en un solo día) y `formatearHoras`.
- `src/app/admin/(panel)/horas/`: `page.tsx` (server, pasa datos de muestra), `_components/panel-horas.tsx`
  (client: navegador de mes, totales por empleado, detalle por día expandible, estado vacío),
  `acciones.ts` (`exportarHoras` en **stub**), `_datos-muestra.ts` (empleados activos + marcas de
  diciembre 2026, con un turno nocturno y uno abierto).

## Decisiones de diseño

- **Jornadas por mes, no por día**: se arman sobre todas las marcas del mes del empleado y después se
  asigna cada jornada al día de su **entrada**, así un turno 22:00→01:00 cuenta entero en el día que
  empezó (la rotisería cierra tarde). Edge conocido: un turno que cruza el **fin de mes** queda
  partido (se documenta; se resuelve en VO-1 con la query real).
- **Mes por defecto estático** (el de los datos de muestra), no `new Date()` en el server: evita el
  fallo de `cacheComponents` en el prerender. "Este mes" se calcula en el click (cliente).
- **Turno sin salida** (olvido): se muestra "sin cerrar" y **no suma horas** hasta corregirlo.

## QA (tree completo, verde)

- `tsc` 0 · `lint` 0 · **149 tests** (6 nuevos del reporte) · `next build` 0 errores:
  `/admin/horas` dinámica (admin), sin romper el resto.
- **No verificable en Chrome**: pantalla de admin (requiere login + datos). El dominio queda cubierto
  por tests.

## Pendiente

- **Persistir + leer de la base** (query de fichajes por mes) + verificación de sesión en `auth()` +
  generación real del `.xlsx` → VO-1.
- Corrección de marcas por el admin (olvidos) → follow-up (coordinado con VO-30).
- Indexar este doc en el índice de `docs/features/` (se coordina, varios editan).
