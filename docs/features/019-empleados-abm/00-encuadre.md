# VO-29 — Empleados (ABM, RRHH)

**Última revisión:** 2026-12-23 · Sesión [ce3654]

Primer ticket de la Fase 1.c (control horario / RRHH, módulo 11 de
[`docs/producto/modulos.md`](../../producto/modulos.md)). ABM de empleados del local, base para el
fichaje (VO-30) y el reporte de horas (VO-31). Funcionalidad nueva → `/feature` + Gate 1.

## Gate 1 — aprobado por Erik (23/12/2026)

Diseño presentado y aprobado directo en la sesión (sin cambios). Decisiones:

- **Entidad `empleado` propia** (no es un `usuario`): fichan **todos** los empleados, usen o no el
  sistema de pedidos (modulos.md 11.1). Campos: `nombre`, `activo`, `pin_hash`, `usuario_id` (FK
  opcional a `usuarios`).
- **PIN de 4 dígitos, hasheado** (bcrypt, misma regla que las contraseñas; D7). Lo fija el admin en el
  alta; en edición, en blanco = no se cambia. **No es único** entre empleados: en el fichaje (VO-30) se
  elige primero el nombre, así que el nombre desambigua. Es anti-"fichar por otro", no una credencial
  de seguridad fuerte (4 dígitos = baja entropía, asumido).
- **Vínculo a usuario**: opcional (dropdown "Sin usuario" / lista de usuarios). Solo para quien además
  entra al sistema de pedidos.
- **UI**: mismo patrón que el ABM de Usuarios (VO-13) — lista + formulario. Sin mockup propio.
- **Alcance**: solo el ABM. Fichaje (VO-30) y reporte (VO-31) van aparte.

## Qué se construyó

- `src/lib/validaciones/empleado.ts` (+ `.test.ts`, 6 tests): `empleadoInputSchema` (nombre, pin
  `^\d{4}$`, activo default true, usuarioId opcional/nullable).
- `src/lib/db/schema.ts`: tabla `empleados` + `empleadosRelations` (→ usuario). **Migración borrador
  `drizzle/0004`** (no aplicada).
- `src/app/admin/(panel)/empleados/`: `_datos-muestra.ts` (EmpleadoMuestra sin el hash), `acciones.ts`
  (guardar/eliminar en **stub** hasta VO-1, validan con Zod), `page.tsx` (lista), `nuevo/page.tsx`,
  `[id]/page.tsx`, `_components/form-empleado.tsx`.

## QA

- `tsc --noEmit` 0 · `lint` 0 · `next build` 0/0 · suite **117 tests** (6 nuevos), 0 fallas.
- **No verificable en Chrome**: el admin necesita login + DB (VO-1). Queda respaldado por los tests y
  el build.

## Pendiente

- **Link en el rail** "Empleados" (solo-admin): el rail lo maneja la sesión del shell [5b6865] (como el
  link de VO-22). Coordinar con esa sesión; no se tocó el shell para no pisar.
- **Persistir** (alta/edición/baja reales + hash del PIN) → VO-1.
- Indexar este doc en el índice de `docs/features/` (se coordina, varios editan).
