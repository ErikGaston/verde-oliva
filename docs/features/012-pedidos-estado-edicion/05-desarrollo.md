# 012 — Pedidos: cambiar estado + editar · Desarrollo (VO-10)

> **Última revisión:** 2026-12-22 · Sesión `[5b6865]`

Entregado en dos partes, cada una verificada en Chrome y commiteada:
- **Parte 1 — ciclo de estado** (commit `bcced17`).
- **Parte 2 — editar** (commit `365588b`).

## Qué se hizo

| Archivo | Cambio |
|---|---|
| `pedidos/acciones.ts` | **Nuevo** (`'use server'`): `cambiarEstadoPedido`, `cancelarPedido`, `eliminarPedido` — stubs que validan la transición con `estado.ts`. |
| `pedidos/_components/acciones-pedido.tsx` | **Nuevo** (Client): botones del ciclo (avanzar/cancelar/eliminar) con confirmación inline, pending y mensaje de resultado. |
| `pedidos/_components/detalle-pedido.tsx` | Reemplaza los botones deshabilitados por `<AccionesPedido>`; agrega el botón "Editar" (solo si `puedeEditar`); acepta `esAdmin`. |
| `pedidos/[id]/page.tsx` | Lee la sesión (`auth()`) para el rol y pasa `esAdmin` al detalle. |
| `pedidos/nuevo/acciones.ts` | **+`editarPedido`** (stub con `pedidoId`, misma validación que `cerrarPedido`). |
| `pedidos/nuevo/_components/tomar-pedido.tsx` | Acepta `modo`/`pedidoId`/`inicial`; en `editar` precarga el estado, cambia textos/ícono y usa `editarPedido`. El modo `nuevo` (VO-8) no cambia (defaults). |
| `pedidos/[id]/editar/page.tsx` | **Nuevo** (Server): guard `puedeEditar` (si no, mensaje + volver), precarga desde el pedido y renderiza `TomarPedido` en modo editar. |

## Decisiones / desvíos
1. **Rol admin para eliminar**: el detalle lee `auth()` y pasa `esAdmin`; el botón de borrado real solo
   aparece para admin y solo en pedidos finales. En VO-1 la server action además re-verifica el rol en
   el servidor (no alcanza con esconder el botón) — TODO marcado.
2. **Confirmación inline** (no `confirm()` nativo) para cancelar y eliminar: mejor en una POS táctil y
   evita diálogos del navegador.
3. **Editar = reusar `TomarPedido`**: se parametrizó la pantalla de VO-8 (`modo`/`inicial`) en lugar de
   duplicarla. El modo `nuevo` queda idéntico (verificado que no hay regresión por los defaults).
4. **Reconciliación de líneas al editar**: si una línea coincide por nombre con un producto actual, usa
   su id (tocar ese producto incrementa la línea); si no (snapshot de un producto que cambió), id
   sintético. En VO-1 se reconcilia por `productoId` real.
5. **Bug encontrado y arreglado**: el mensaje de resultado mostraba el de la primera acción no-inicial
   (tapaba el de "cancelar" con el de "marcar listo"); se muestra el de la última acción disparada.

## Validación
```
npx tsc --noEmit   → OK
npm run lint       → 0 problemas
npm run build      → mis rutas compilan (ƒ /admin/pedidos/[id], /admin/pedidos/[id]/editar)
```
> **Nota:** al cerrar VO-10, `next build` quedó momentáneamente rojo por un problema en la ruta pública
> `/` (otra sesión, VO-23: `new Date()` en el prerender con cacheComponents) — **ajeno a este ticket**,
> no toca `pedidos/**`. Se le avisó a esa sesión. Confirmar el build verde completo una vez resuelto.

**Verificación visual SÍ** (rutas públicas descartables, ya borradas; server frenado):
- Avanzar estado (#1042 → "Marcado Listo", mensaje stub), cancelar (confirmación inline + mensaje),
  eliminar visible solo admin + pedido final (#1041 entregado) y **oculto para operador**.
- Editar #1042: precarga correcta (2 líneas con `-/+`, origen WhatsApp, zona Mi Valle Golf, cliente,
  dirección y nota; total $24.700), reconciliación por nombre (Muzzarella con badge en la grilla), y
  "Guardar cambios" → mensaje stub con el total recalculado.

## Pendiente (diferido)
- Persistir estado/edición/baja e imprimir (VO-1 + VO-11); `en_camino` + timestamps (VO-25).
- QA dentro del shell autenticado (hoy se probó el componente aislado).
