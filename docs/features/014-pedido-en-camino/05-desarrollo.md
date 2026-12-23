# 014 — Pedido: responsable + en camino + timestamps · Desarrollo (VO-25)

> **Última revisión:** 2026-12-23 · Sesión `[5b6865]`

## Qué se hizo

### Dominio (`src/lib`)
| Archivo | Cambio |
|---|---|
| `pedidos/estado.ts` | Suma `en_camino` al tipo; `siguienteEstado(estado, esEnvio)` bifurca en "listo" (envío → en_camino; retira → entregado). `puedeAvanzar`/`puedeTransicionar` toman `esEnvio` opcional (retrocompat con VO-10: default = retira). `en_camino` no es final. |
| `pedidos/estado.test.ts` | +5 casos (ruta retira, ruta envío con en_camino, bifurcación de "listo", en_camino editable/cancelable). |
| `db/schema.ts` | `estado_pedido` enum suma `en_camino`; `pedidos` suma `usuario_id`/`cancelado_por` (FK usuarios) + `listo_en`/`en_camino_en`/`entregado_en`/`cancelado_en` (timestamptz nullable). |
| `drizzle/0002_...sql` | Migración **borrador** (ADD VALUE + 6 columnas + 2 FK). No se aplica (VO-1). |

### UI y acciones (`pedidos/**`)
| Archivo | Cambio |
|---|---|
| `_components/detalle-pedido.tsx` | Stepper condicional: 4 pasos (envío) / 3 (retira); hora debajo de cada paso cumplido; "Tomado por {nombre}"; en cancelado, "por {quién} · hora". Pasa `esEnvio` a las acciones. |
| `_components/acciones-pedido.tsx` | Recibe `esEnvio`; el botón avanzar usa `siguienteEstado(estado, esEnvio)` (en envío "listo" → "Marcar en camino"); manda `entregaDomicilio` al server. |
| `acciones.ts` | `cambiarEstadoPedido` valida con `esEnvio`; `cancelarPedido` registra quién canceló (`auth()`). TODO (VO-1): sellar timestamps y usuario_id al persistir. |
| `_presentacion.ts` | `en_camino` en `ESTADO_LABEL`/`_LARGO`/`_BADGE`. |
| `_components/lista-pedidos.tsx` | `en_camino` en el filtro de estado. |
| `_datos-muestra.ts` | `PedidoMuestra` suma los timestamps + `responsable`/`canceladoPorNombre` (display); datos con casos (un pedido en camino, uno cancelado con quién, tiempos por transición). |
| `admin/(panel)/page.tsx` | `en_camino` en el `ESTADO_BADGE` del dashboard (consecuencia del enum nuevo). |

## Decisiones / desvíos
1. **`siguienteEstado` deja de ser lineal**: la bifurcación de "listo" depende de envío/retira. Se hizo
   con `esEnvio` opcional (default retira) para no romper a los llamadores de VO-10, con tests de ambas rutas.
2. **Responsable por nombre en la muestra**: en la base real sale del join con `usuarios` (VO-1); en
   muestra se guarda el nombre para mostrar.
3. **Timestamps se sellan en el server al transicionar** (stub hasta VO-1): el modelo ya tiene las columnas.
4. **Coordinación con VO-27** (otra sesión, mismo working tree): fui primero en `schema.ts`; el peer
   agrega la tabla `adicionales` encima tras mi push. Commits por paths explícitos, sin pisarnos.

## Pendiente (diferido)
- Persistir el estado/timestamps/responsable (VO-1) e imprimir (VO-11).
- Reportes de tiempo de preparación (usan estos timestamps) → ticket de reportes.
