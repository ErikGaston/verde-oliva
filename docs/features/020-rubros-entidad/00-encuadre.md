# 020 — Rubros como entidad (VO-21)

> **Última revisión:** 2026-12-23 · Sesión `[a18b1f]` · Tier **compacto orquestado inline**
> (sin mockup previo; se diseña acá. Toca datos → Gate 1 obligatorio antes de construir.)

## Problema

Hoy el **rubro** de un producto es un **texto libre** (`productos.categoria varchar(60)`). Eso significa:

- No hay orden del menú: los rubros salen alfabéticos o por id, no como el local los quiere mostrar.
- No se puede desactivar un rubro (ej. "Promos" fuera de temporada) sin tocar cada producto.
- Un typo ("Hamburgesas") crea un rubro fantasma. No hay fuente única de rubros.
- El menú público (VO-14) y el POS no tienen un orden estable para mostrar las categorías.

**VO-21 convierte el rubro en una entidad propia**, ordenable y con estado `activo`. Es la base de
VO-6 (y el orden del menú público). "Va antes de VO-6" según PRIORIDAD.

## Alcance

### Entra
1. **Tabla `rubros`**: `id`, `nombre` (único), `posicion` (orden en el menú), `activo`, timestamps.
2. **`productos`**: se reemplaza `categoria` (varchar) por **`rubroId`** (FK nullable → `rubros.id`) y
   se agrega **`posicion`** (orden del producto dentro de su rubro).
3. **ABM `/admin/rubros`** (pantalla táctil POS, 100% de ancho/alto): listar por posición, **crear**,
   **renombrar**, **borrar** (bloqueado si tiene productos), **activar/desactivar** y **reordenar ↑/↓**.
4. **Consumidores actualizados** (todos pasan de `categoria` string a rubro entidad):
   - `productos`: form (select de rubro por id), lista, filtro, detalle, acciones, aumento por rubro.
   - `tomar-pedido`: las solapas de rubro usan los rubros **activos** ordenados por posición.
   - `reportes`: "ventas por rubro" (VO-28) agrupa por el rubro de la entidad.
5. **Rail**: link "Rubros" junto a "Productos".
6. **Migración Drizzle en borrador** (categoria→rubro_id) — se escribe, **no se aplica** (no hay DB, VO-1).
7. **Datos de muestra**: `RUBROS_MUESTRA` pasa de `string[]` a entidades `{id,nombre,posicion,activo}`;
   `PRODUCTOS_MUESTRA` referencia `rubroId`.

### No entra (follow-up)
- **Reordenar productos dentro de un rubro con UI** (drag o ↑/↓ en la lista de productos). Se agrega la
  **columna `posicion`** y el **orden-por-posicion**, pero el control para reordenar productos queda
  como ticket aparte (VO-21 ya es ~1 día; sumar eso lo infla). El menú público (VO-14) igual puede
  ordenar por `posicion` apenas exista data.
- Activar/desactivar afecta la cara pública y las solapas del POS; en las pantallas de administración
  (productos, rubros) se ven **todos** para poder gestionarlos.

## Decisiones de datos (a confirmar en Gate 1)

- **D1 — `rubroId` nullable.** Un producto puede quedar "sin rubro" (ej. recién creado, o su rubro se
  borró). En el menú se agrupan aparte / al final. Alternativa (rubro obligatorio) es más rígida para
  la carga diaria. **Propongo nullable.**
- **D2 — Borrar un rubro con productos: bloqueado.** Si el rubro tiene productos, no se borra: se avisa
  cuántos y se ofrece **desactivarlo**. Más seguro que reasignar a null en silencio. (Un rubro vacío sí
  se borra.)
- **D3 — `activo`** controla visibilidad en **menú público + solapas del POS**, no en las pantallas de
  admin. Un rubro inactivo no borra sus productos.
- **D4 — Migración** (borrador, no se aplica): crea `rubros` con las `categoria` distintas que existan
  (posición por orden de aparición), agrega `rubro_id`/`posicion` a productos, backfillea `rubro_id`
  por nombre, y **dropea `categoria`**. Sin datos reales aún (VO-1), el riesgo es nulo; queda lista para
  cuando haya base.

## Coordinación multi-sesión
- Toca **`schema.ts`**, donde `[ce3654]` ya tiene `empleados` (VO-29) commiteado. Son tablas/columnas
  distintas. **Avisé a `[ce3654]`** para serializar la migración (número siguiente, probablemente 0005)
  y el commit de schema.ts. No edito schema hasta acordar el número.
- `tomar-pedido.tsx` y `reportes` son archivos que ya trabajé (VO-24/25/26/28). `productos` es mío
  (VO-5/6). El único cruce real es schema.ts con `[ce3654]`.

## Plan técnico (orden de construcción)
1. (Tras acuerdo con `[ce3654]`) schema.ts: tabla `rubros` + `productos.rubroId/posicion` + relations.
   Generar migración borrador con el número acordado.
2. Dominio puro `src/lib/rubros/rubros.ts`: `reordenar(lista, id, 'subir'|'bajar')` (recomputa
   posiciones) + `rubrosVisibles(lista)` (activos ordenados) + tipos. Con test.
3. Datos de muestra (rubros entidad + productos.rubroId).
4. ABM `/admin/rubros` (Server Component + acciones + componente cliente para reordenar/togglear).
5. Enganchar consumidores: productos (form/lista/filtro/detalle/acciones/aumento), tomar-pedido, reportes.
6. Rail: link "Rubros".
7. QA: tsc/lint/build + suite + verificación en Chrome de los 3 flujos (ABM rubros, alta de producto con
   rubro, solapas del POS).

## Estimación
~1 día (medio por el ABM + dominio, medio por enganchar todos los consumidores y QA). El grueso del
riesgo es el reemplazo de `categoria` en ~8 archivos; mitigado porque casi todos son archivos propios.

## Desarrollo + QA
Ver `05-desarrollo.md`. tsc/lint/build **0**, suite **138/138**, verificado en Chrome (ABM completo:
reordenar, crear, renombrar, duplicado rechazado, activar/desactivar, borrar con/sin productos; lista
de productos por rubro). Migraciones **0005/0006** borrador. Menú público y reportes quedaron sin tocar
(desacoplados del schema).

## Gate 1 — APROBADO (2026-12-23)
Erik: "Hago el refactor completo" — me hago cargo del cambio `categoria`→`rubroId` en **todos** los
consumidores, incluido el menú público de `[6ecea9]` (esa sesión no corre; sus archivos están
commiteados, no hay trabajo en vuelo que pisar). Decisiones D1-D4 según lo propuesto.

**Coordinación cerrada con `[ce3654]`:** tomo migración **0005** (empleados/0004 ya es HEAD); renumeré
mi carpeta a **020** (ellos mantienen 019-empleados-abm); y sumo al rail el ítem "Empleados"
(solo-admin → `/admin/empleados`, pantalla ya hecha por VO-29) cuando toque el shell para el link de
"Rubros".
