# 020 — Rubros como entidad · Desarrollo (VO-21)

> **Última revisión:** 2026-12-29 · Sesión `[a18b1f]`

## Qué se hizo

### Datos (`schema.ts` + migraciones)
- Tabla **`rubros`** (`id`, `nombre` único, `posicion`, `activo`, timestamps) + relations
  `rubros ↔ productos`.
- `productos`: se quitó `categoria` (varchar) y se agregó **`rubroId`** (FK nullable → `rubros.id`) y
  **`posicion`**.
- Migraciones **borrador** (no se aplican hasta VO-1): **0005** crea `rubros` + agrega las columnas;
  **0006** dropea `categoria`. En 0006 quedó comentado el backfill (insert de rubros distintos + update
  de `rubro_id`) para cuando haya datos reales. Se generaron en dos pasos porque drizzle-kit pide TTY
  para resolver drop+add en una sola corrida (acá no hay consola interactiva).

### Dominio puro (`src/lib/rubros/rubros.ts`) + test (9 casos)
`rubrosOrdenados` (por posición, desempata por nombre), `rubrosVisibles` (solo activos, para menú/POS),
`siguientePosicion` (alta al final) y `reordenar` (sube/baja un rubro y renumera 1..n sin huecos).

### UI
| Archivo | Cambio |
|---|---|
| `rubros/page.tsx` + `_components/panel-rubros.tsx` (NUEVOS) | **ABM `/admin/rubros`**: listar por posición, **crear**, **renombrar** (inline), **borrar** (bloqueado si tiene productos), **activar/desactivar** y **reordenar ↑/↓**. Táctil, ancho completo. Interactivo sobre la muestra; banner que aclara que persiste con VO-1. |
| `validaciones/rubro.ts` (NUEVO) | zod del nombre (1-60), reusable en el alta real. |
| `productos/_datos-muestra.ts` | `RUBROS_MUESTRA` pasó de `string[]` a entidades `Rubro[]`; `PRODUCTOS_MUESTRA` usa `rubroId`+`posicion`; helpers `rubroMuestraPorId`/`nombreRubro`. |
| `productos` form/lista/page/[id]/acciones/aumento + `validaciones/producto.ts` | Todos de `categoria` (string) a `rubroId` (entidad): select por id, filtro y listado por rubro, conteo, aumento por rubro. |
| `tomar-pedido.tsx` | Las solapas de rubro usan `rubrosVisibles` (solo **activos**, ordenados); filtro de grilla por `rubroId`. |
| `rail-admin.tsx` | Link **"Rubros"** (ítem principal, junto a Productos) + link **"Empleados"** (solo-admin, para VO-29 de `[ce3654]`). |

### Decidido no tocar (desacoplado, no se rompe)
- **Menú público** (`src/app/menu`, `menu-publico.tsx`, `src/lib/datos-muestra.ts`): tiene su propia
  interfaz `ProductoMenu` con `categoria: string`, **no importa del schema**. Compila igual. Lo
  reconectará VO-14/`[6ecea9]` a los rubros reales cuando haya base. (Erik había aprobado tocarlo, pero
  resultó innecesario: más limpio dejarlo.)
- **Reportes** (`ventas.ts`): su `LineaVenta.categoria` es un campo de dominio ya documentado como
  "rubro", también desacoplado del schema. Renombrarlo sería churn cosmético sobre VO-28 recién
  mergeado.

## Coordinación multi-sesión
- `schema.ts`: `[ce3654]` ya tenía `empleados`/0004 commiteado y pusheado → arranqué de su HEAD y tomé
  **0005/0006**. Le avisé antes de editar.
- Carpeta renumerada **019→020** (ellos tienen 019-empleados-abm).
- Sumé el link "Empleados" al rail que ellos necesitaban (manejo yo el shell).

## QA (inline, 2026-12-23)
- `npx tsc --noEmit` → **0**. `npm run lint` → **0**. `npm run build` → **0** (`/admin/rubros` ƒ).
- Suite **completa** → **138/138** (+9 de `rubros`, +2 de validación de producto con `rubroId`).
- **Verificado en Chrome** (ruta descartable, ya borrada): reordenar ↑/↓ (renumera sin huecos),
  agregar, renombrar inline, **rechazo de nombre duplicado**, activar/desactivar (rubro inactivo se
  ve atenuado), borrar un rubro de 0 productos, borrar bloqueado en rubros con productos; la lista de
  productos muestra la columna Rubro y filtra por rubro.

## No está terminado
- **Persistir** (VO-1): el ABM arma la UI sobre la muestra; falta conectar Server Actions
  (crear/renombrar/reordenar/activar/borrar) y la consulta real. El dominio y la validación ya quedan.
- **Reordenar productos dentro de un rubro con UI**: la columna `posicion` y el orden-por-posición
  entran; el control para reordenar productos queda como follow-up (fuera de alcance de VO-21).

## Follow-up VO-21.1 — reordenar productos dentro de un rubro (2026-12-23)
Erik pidió seguir con el follow-up que se había dejado afuera. Hecho:
- Dominio puro `src/lib/productos/orden.ts` (`productosPorPosicion` + `reordenarProducto`, que mueve un
  producto dentro de **su** rubro y renumera; no cruza rubros) — reusa `reordenar` de rubros; **5 tests**.
- `lista-productos.tsx`: cuando hay **un rubro elegido y sin búsqueda**, aparece la columna "Orden" con
  ↑/↓ para reordenar los productos de ese rubro (orden por `posicion`). Nota de que se guarda con VO-1.
  En "Todos" o buscando, la lista queda de solo lectura.
- Muestra: se sumó un tercer Lomo para que el reordenar sea demostrable.
- De paso (pedido de `[ce3654]`): link **"Horas"** (solo-admin → `/admin/horas`, VO-31) en el rail.
- `tsc`/`lint`/`build` **0**, suite **149/149**, **verificado en Chrome** (reordenar dentro del rubro;
  "Todos"/búsqueda sin columna de orden; extremos deshabilitados).

## Gate 2 — (pendiente de aprobación de Erik)

## Actualización 2026-12-29 — con datos reales

> Reemplaza lo que arriba figura como pendiente de VO-1.

Commit `8e4899f`. Todo el ABM guarda (`src/lib/db/rubros.ts`), solo `admin`, y también el orden de los
productos dentro del rubro. El orden se ve al instante y vuelve atrás si el servidor lo rechaza.
