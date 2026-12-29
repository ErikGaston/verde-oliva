# VO-30 — Fichaje en el POS (RRHH)

**Última revisión:** 2026-12-29 · Sesión [ce3654]

Segundo ticket de la Fase 1.c (RRHH, módulo 11.2 de
[`docs/producto/modulos.md`](../../producto/modulos.md)). Pantalla de fichaje en el POS: el empleado
marca entrada/salida; las jornadas se derivan de los pares. Base del reporte de horas (VO-31).
Funcionalidad nueva → `/feature` + Gate 1.

## Gate 1 — aprobado por Erik (23/12/2026)

Decisión de arquitectura aprobada:

- **Ruta `/fichaje`, FUERA de `/admin`**: el fichaje lo usan todos los empleados (cocina, cadetes) que
  **no tienen login de admin**, así que no puede vivir detrás de Auth.js (`proxy.ts` protege solo
  `/admin/:path*`). Es una pantalla kiosco **gated por PIN del empleado**, no por sesión.
- **Flujo** (táctil 1366×768): grilla de empleados activos → tocar nombre → teclado numérico de PIN →
  el sistema muestra Entrada o Salida según la última marca → confirmar.
- **Dominio** `src/lib/rrhh/fichaje.ts`: `derivarJornadas` empareja entrada→salida (maneja jornada
  abierta, salida huérfana, dos entradas seguidas), `proximaAccion` y `totalMinutos`.
- **Alcance**: solo el kiosco + dominio. El reporte mensual + export Excel es VO-31. La **corrección
  de marcas por el admin** queda como follow-up (no infla este ticket).

## Qué se construyó

- `src/lib/rrhh/fichaje.ts` (+ `.test.ts`, 10 tests): tipos `Marca`/`Jornada`, `derivarJornadas`,
  `proximaAccion`, `totalMinutos`.
- `src/app/fichaje/`: `page.tsx` (server; calcula próxima acción con marcas de muestra, estático),
  `_components/kiosco-fichaje.tsx` (kiosco táctil con teclado de PIN), `acciones.ts`
  (`registrarFichaje` en **stub**), `_datos-muestra.ts` (empleados activos + marcas de ejemplo).
- **Sin tocar `schema.ts`**: la tabla `fichajes` + migración se agregan aparte, para no colisionar con
  la sesión que está en VO-21 (rubros) sobre `schema.ts`. Ver "Pendiente".

## Seguridad (anotada para VO-1)

`registrarFichaje` hoy valida solo el formato del PIN (4 dígitos) y **no verifica ni persiste**. En
VO-1:
- verificar el PIN con **bcrypt.compare** contra `empleado.pin_hash` (hoy se acepta cualquier PIN);
- determinar el estado real (última marca) **en el servidor**, no confiar en el `tipo` del cliente;
- **rate-limit** contra fuerza bruta (4 dígitos = 10.000 combos) porque `/fichaje` es alcanzable sin
  login.

## QA

- `lint` 0 · suite: **10 tests nuevos** del dominio, todos pasan · `tsc`/`build` de mis archivos sin
  errores (el tree compartido estaba rojo por VO-21 en vuelo de otra sesión, no por este cambio;
  se re-verifica el build completo cuando el tree quede verde).
- **No verificable en Chrome**: el kiosco con datos reales necesita empleados + marcas (VO-1). El
  dominio queda cubierto por tests.

## Correcciones

- **29/12/2026**: si el último que había fichado volvía a tocar su nombre, el kiosco le mostraba el
  "Entrada registrada" anterior en vez del teclado, y no podía marcar la salida hasta que fichara otro o
  se recargara la página. El error de PIN de uno también le aparecía al siguiente. El PIN y el resultado
  pasaron a `FichajeEmpleado`, que se desmonta al volver a la grilla.

## Pendiente

- **Tabla `fichajes`** (empleado, tipo, momento `timestamptz`) + migración: se agrega cuando la sesión
  de VO-21 libere `schema.ts` (coordinado; evita choque de migración).
- **Persistir** + verificación real del PIN + rate-limit → VO-1.
- **Corrección de marcas por el admin** (olvidos) → follow-up / VO-31.
- Indexar este doc en el índice de `docs/features/` (se coordina, varios editan).
