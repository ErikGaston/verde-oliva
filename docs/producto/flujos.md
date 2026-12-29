# Flujos de usuario

> **Última revisión:** 2026-12-29

Los recorridos de punta a punta del MVP, con sus **criterios de aceptación** (condiciones que lo dan
por terminado). Un flujo que no se puede demostrar en pocos minutos conviene partirlo en partes más
chicas. El detalle por funcionalidad vive en los PRD de [`../features/`](../features/README.md); acá
está la vista de conjunto.

## Flujo 1 — El cliente hace un pedido (cara pública)

**Actor:** cliente final, desde el celular, sin login.

1. Entra a la landing y abre el **catálogo**.
2. Ve productos **disponibles** con precio real, por rubro.
3. Agrega productos, cantidades y **adicionales**; ve el **total**.
4. Elige **envío** (y **zona**) o **retira**.
5. Carga **nombre, teléfono**, dirección (si envío) y **hora** (opcional).
6. Confirma → se abre **WhatsApp** con el pedido escrito en el mensaje, hacia el número del local.

**Criterios de aceptación:**
- El catálogo muestra solo productos `disponible = true` con el precio vigente.
- El total refleja productos y adicionales × cantidades (+ costo de la zona si es envío; sin zonas
  cargadas, el envío figura "a confirmar").
- Con envío, no deja enviar por debajo del **mínimo de pedido** configurado.
- El mensaje de WhatsApp sale **legible y completo** (ítems, cantidades, total, entrega, datos, hora).
- No hay pago online; el mensaje deja claro que **se paga al recibir**.
- La web **no guarda** el pedido (solo arma el mensaje).

## Flujo 2 — El local toma un pedido y lo prepara (admin)

**Actor:** operador, en el POS, con login.

1. Entra al admin (sesión validada en el servidor).
2. Carga un pedido: productos por rubro, cantidades, **envío/retira (+ zona)**, datos de contacto.
3. Cierra el pedido → se imprimen **2 tickets** (comanda del local + comprobante del cliente). El pedido
   queda en **`en_preparacion`**.
4. **Durante la vida del pedido** el operador puede: **editarlo** (ítems, cantidades, datos),
   **avanzar su estado** (`en_preparacion → listo → entregado`), **cancelarlo** (queda `cancelado`, no
   se borra) o **reimprimir** sus tickets.

**Criterios de aceptación:**
- Solo con sesión válida se puede cargar, editar, cambiar estado o cancelar un pedido.
- El total y el costo de envío (según zona) se calculan en el servidor; **editar** un pedido recalcula
  el total.
- Al cerrar, salen **las dos copias** del ticket; se pueden **reimprimir** después.
- **Cancelar** marca el pedido `cancelado` y lo saca del flujo activo **sin borrarlo** (no descuadra el
  reporte). El **borrado real** queda solo para un error de carga.
- No se edita ni se reabre un pedido ya `entregado` o `cancelado`.
- El pedido queda registrado para el **reporte por fecha**.
- Este mismo flujo sirve para **transcribir lo que llegó por WhatsApp**: el operador lo carga como un
  pedido más (entra como `en_preparacion`, con `origen = whatsapp`).

## Flujo 3 — El admin gestiona el catálogo

**Actor:** admin, con login.

1. Alta / edición / baja de productos (nombre, rubro, precio, disponibilidad).
2. **Aumento de precio por rubro** (sube un monto a toda una categoría).
3. ABM de **zonas de envío** (nombre + precio).

**Criterios de aceptación:**
- Un producto nuevo aparece en el catálogo público según su disponibilidad.
- El aumento por rubro afecta solo a los productos de esa categoría.
- Las zonas cargadas quedan disponibles para elegir al tomar un pedido.
- Cambiar un precio **no** altera el precio de pedidos ya registrados (snapshot en el detalle).

## Flujo 4 — El admin mira las ventas

**Actor:** admin, con login.

1. Elige un **rango de fechas**.
2. Ve el **listado de pedidos** del período y el **total vendido**.

**Criterios de aceptación:**
- El rango se interpreta en zona `America/Argentina/Cordoba` (no UTC).
- El total suma correctamente los pedidos del rango.
- No se exponen datos de pedidos fuera del admin.

## Notas

- Todos los flujos admin corren en el **POS táctil 1366×768** con hardware viejo → UI liviana, targets
  grandes, sin hover (ver [requisitos no funcionales](../tecnico/requisitos-no-funcionales.md)).
- La cara pública es **mobile-first** (probar a 360 px).
