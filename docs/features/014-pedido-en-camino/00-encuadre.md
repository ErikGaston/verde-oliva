# 014 — Pedido: responsable + "en camino" + timestamps (VO-25)

> **Última revisión:** 2026-12-23 · Sesión `[5b6865]` · Estado: 🔍 investigando (pre-Gate 1)
> **Tier:** completo (funcionalidad nueva, sin mockup) **orquestado inline** — ajusta la pantalla de
> detalle (A5) que ya construí (VO-9/VO-10). Se mantienen Gate 1 (con prototipo), QA y Gate 2.

## Qué pide VO-25
Tres cosas sobre el pedido, al gestionarlo:
1. **Quién lo tomó** (`usuario_id`) y **quién lo canceló** (`cancelado_por`).
2. Un estado nuevo **`en_camino`**, paso **opcional solo para envíos**: `en_preparacion → listo →
   [en_camino] → entregado`. El que retira **saltea** en_camino (`listo → entregado`).
3. **Timestamps por transición**: `listo_en`, `en_camino_en`, `entregado_en`, `cancelado_en` → para
   medir el tiempo de preparación/entrega.

## Decisiones ya tomadas (21/12, `docs/producto/modulos.md` § responsable + en camino)
Las tres de arriba están definidas. `en_camino` es **solo envíos**; retira no lo ve.

## Qué ya existe (reutilizar)
- Máquina de estados `src/lib/pedidos/estado.ts` (ciclo lineal de 3 estados + cancelado).
- `AccionesPedido` (botón avanzar usa `siguienteEstado`), el stepper del detalle y `pedidos/acciones.ts`.
- `auth()` (`@/auth`) con `session.user` (id/nombre/rol) para el responsable.

## Qué falta (y dónde — ⚠️ cruza lanes)
| Capa | Cambio | Lane |
|---|---|---|
| **Estados** | `estado.ts`: sumar `en_camino`; `siguienteEstado(estado, esEnvio)` (listo→en_camino si envío, si no →entregado); `puedeTransicionar` con esEnvio. Tests. | `src/lib` (mío, coordino) |
| **Datos** | `estado_pedido` enum suma `en_camino`; `pedidos`: `usuario_id`, `cancelado_por` (FK usuarios), `listo_en`/`en_camino_en`/`entregado_en`/`cancelado_en` (timestamptz nullable). Migración **borrador**. | `src/lib/db/schema.ts` (coordinar con VO-27) |
| **Acciones** | `cambiarEstadoPedido`/`cancelarPedido`: leer `esEnvio`, validar con la máquina nueva, sellar el timestamp y el `usuario_id`/`cancelado_por` desde `auth()` (stub hasta VO-1). | `pedidos/acciones.ts` (mío) |
| **UI** | Stepper de 4 pasos para envíos (3 para retira); botón "Marcar en camino" cuando corresponde; mostrar responsable, quién canceló y la hora de cada transición. | `pedidos/**` (mío) |

> **Coordinación:** VO-27 (otra sesión) también toca `schema.ts`, `detalle-pedido.tsx` y
> `_datos-muestra.ts`. Protocolo acordado: anunciar antes de tocar un compartido, commits chicos por
> paths explícitos, releer si cambió hace poco.

## Diseño (para el Gate 1 — ver `prototipo.html`)
Cambia solo la tarjeta **"Estado del pedido"** del detalle (A5):
- **Stepper**: para un **envío**, 4 nodos — En preparación · Listo · **En camino** · Entregado. Para
  **retira**, 3 — En preparación · Listo · Entregado. Debajo de cada nodo cumplido, la **hora** (HH:mm).
- **Botón avanzar**: el texto sigue a `siguienteEstado` — en un envío en estado "listo" dice **"Marcar
  en camino"**; en "en camino" dice "Marcar entregado"; en retira salta a "Marcar entregado".
- **Responsable**: una línea "Tomado por {nombre}"; si está cancelado, "Cancelado por {nombre}".
- Cancelado se sigue mostrando como hoy (no entra al stepper).

## No-alcance
- Persistir e imprimir → VO-1 / VO-11 (hoy stub sobre muestra).
- Reportes de tiempo de preparación (usan estos timestamps) → quedan para reportes (VO-12+).
- Asignar repartidor como entidad / tracking GPS → fuera del MVP.

## Estimación
~3-4 h (máquina de estados + schema + acciones + ajuste del stepper/detalle, con tests).

---

## Gate 1 — APROBADO (2026-12-23)
Erik aprobó el diseño del prototipo ("si"). Sin cambios.

## Desarrollo
Ver `05-desarrollo.md`.

## QA (inline, 2026-12-23)
- `npx tsc --noEmit` → **0**. `npm run lint` → **0**. `npm run build` → **0/0**.
- Suite **completa** de tests → **98/98** (sumé 5 casos a `estado.test.ts`; incluye el fix de VO-27
  del peer en `validaciones/pedido.test.ts`). *(Aprendizaje de VO-24: correr toda la suite, no solo
  `pedidos/*.test.ts`.)*
- Migración `drizzle/0002_marvelous_master_mold.sql` (enum `en_camino` + 6 columnas + 2 FK). **No se
  aplica** (VO-1). Nota: `ALTER TYPE ... ADD VALUE` tiene su cuidado al aplicar (fuera de transacción
  en algunas versiones de PG); se resuelve al correr la migración en VO-1.
- **Verificado en Chrome** (ruta descartable, ya borrada): detalle de **#1040** (en camino, envío):
  stepper de 4 pasos con horas (En prep. 20:49 · Listo 20:58 · En camino 21:10 · Entregado pend.),
  "Tomado por Diego", botón **"Marcar entregado"**. Detalle de **#1039** (cancelado, retira): banner
  "Pedido cancelado · 20:45 / por Gabi" + "Tomado por Gabi" + eliminar (admin). Integración con VO-24
  (descuento, forma de pago) intacta.

## Gate 2 — commit + push a `development`
Erik pidió correr ambos tickets "directamente con /feature". Entregado = pusheado a `development`
(Railway aún no conectado).
