# 012 — Pedidos: cambiar estado + editar (VO-10)

> **Última revisión:** 2026-12-22 · Sesión `[5b6865]`

Completa el ciclo de vida del pedido en el admin: avanzar estado, cancelar, eliminar (admin) y
editar. Diseño aprobado (mockup A5 detalle). Enfoque stub del carril (sin base hasta VO-1).

## Encuadre
- **Ticket:** VO-10. Dep.: VO-9 ✅ (detalle). Reemplaza los controles deshabilitados que VO-9 dejó
  rotulados "VO-10".
- **Prototipo:** [A5 detalle](../../benchmark/mockups/diseno-final/admin-pedido-detalle.html).

## Alcance
- **Cambiar estado** (`en_preparacion → listo → entregado`): botón primario "Marcar listo/entregado",
  valida la transición con la máquina de estados (`estado.ts`).
- **Cancelar** (mientras no esté entregado/cancelado): con confirmación inline.
- **Eliminar** (borrado real, solo error de carga): **solo rol admin** y solo pedidos finales; oculto
  para el operador.
- **Editar**: ruta `/admin/pedidos/[id]/editar` que reusa la pantalla de "tomar pedido" precargada con
  el pedido (ítems, origen, entrega+zona, datos del cliente, nota); "Guardar cambios". Solo pedidos no
  finales (`puedeEditar`).
- **No-alcance:** reimprimir (VO-11); `en_camino` + timestamps por transición (VO-25); persistir (VO-1).

## Reutiliza (no reinventar)
- Máquina de estados `src/lib/pedidos/estado.ts` (`puedeAvanzar`/`puedeCancelar`/`puedeTransicionar`/
  `puedeEditar`/`siguienteEstado`/`esEstadoFinal`).
- La pantalla `TomarPedido` de VO-8 (ahora con `modo`+`inicial`) y `pedidoInputSchema`/`armarPedido`.

## Técnico
- `pedidos/acciones.ts` (`'use server'`): `cambiarEstadoPedido`, `cancelarPedido`, `eliminarPedido` —
  stubs que validan con lógica pura.
- `pedidos/_components/acciones-pedido.tsx` (Client): botones del ciclo con confirmación y pending.
- `pedidos/nuevo/acciones.ts`: `editarPedido` (stub, con `pedidoId`).
- `pedidos/nuevo/_components/tomar-pedido.tsx`: `modo`/`pedidoId`/`inicial` (el modo `nuevo` queda igual).
- `pedidos/[id]/editar/page.tsx` (Server): guard `puedeEditar` + precarga + render.

## Gate 1
Sin Gate 1 nuevo: mockup A5 ya aprobado + enfoque stub aprobado para el carril. Feedback de
full-screen aplicado (la pantalla de editar ocupa todo, igual que tomar pedido).
