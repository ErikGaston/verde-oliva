# Funcionalidades

> **Última revisión:** 2026-12-17

Las funcionalidades se agrupan por cara. Las de la cara admin heredan del legacy (ver
[legacy/referencia.md](../legacy/referencia.md) para el detalle de cómo lo hacía el sistema viejo).

## Cara pública (sin login)

> Confirmada por Erik. El pedido se **envía por WhatsApp** (modelo simple tipo Pedix); la web no
> persiste pedidos.

### Landing
Página de entrada del local: presentación, datos de contacto, cómo pedir. Punto de llegada del
cliente. Mobile-first.

### Catálogo / menú
Lista de productos **disponibles** con su **precio real**, organizados por **rubro/categoría**
(lomos, pizzas, empanadas, hamburguesas, bebidas, promos, menús, etc.). La disponibilidad y el precio
que se muestran son los que carga el admin. Esta es la única parte pública que **lee** la base.

### Armar y enviar el pedido por WhatsApp
El cliente:
1. Elige productos y cantidades (arma el pedido, con su total calculado).
2. Indica **cómo lo recibe**: **envío** (a domicilio) o **retira** en el local.
3. Deja sus **datos de contacto** (nombre, teléfono y, si es envío, dirección) y, si quiere, una
   **hora** para el pedido (opcional).
4. **Envía el pedido**: el sistema abre WhatsApp con el pedido ya escrito en el mensaje (incluida la
   hora, si la indicó), dirigido al número del local (**deep link `wa.me`**, sin API de WhatsApp). Sin
   pago online; **paga al recibir**.

> **A definir:** si el local, al recibir el pedido por WhatsApp, lo carga en el admin (para imprimir
> los tickets y que cuente en reportes). No se inventa hasta que Erik lo confirme.

**Reglas de la cara pública** (de `.claude/rules`): el armado del total y del mensaje se valida en el
cliente; **si** en algún momento la cara pública escribiera en la base, todo input se valida y
sanitiza en el servidor. Los datos personales se piden al mínimo necesario.

## Cara admin (con login)

Corre en el local sobre un **POS táctil con Windows** (ver [arquitectura](../tecnico/arquitectura.md)).

### Autenticación
Login con **Auth.js**. Cada Route Handler / Server Action del admin **verifica la sesión en el
servidor** (no alcanza con esconder el link). Contraseñas **hasheadas** (no texto plano como el
legacy).

### Gestión de pedidos
- **Ver / listar pedidos** tomados por el local.
- **Tomar un pedido** (equivalente al alta del legacy): elegir productos por rubro, cantidades, tipo
  de entrega (envío/retira), datos del cliente, total. Sirve tanto para el pedido de mostrador/teléfono
  como para transcribir el que llegó por WhatsApp (si se decide cargarlo).
- **Modificar** y **eliminar** un pedido.
- **Imprimir los tickets** del pedido (ver "Tickets" abajo).

> Mapeo legacy: `RegistrarPedido`, `ModificarPedido`, `ConsultarPedido`, `EliminarPedido`.

### Gestión de productos (ABMC)
- **Alta / baja / modificación / consulta** de productos (nombre, rubro, precio, disponibilidad).
- **Aumento de precios por rubro**: subir un monto a todos los productos de una categoría (el legacy
  lo hacía con `ActualizarProductoGrupo`).

> Mapeo legacy: `RegistrarProducto`, `ActualizarProducto`, `EliminarProducto`, `ConsultarProducto`.

### Consulta por fecha y reportes
- **Listado de pedidos por rango de fechas** con el **total vendido** del período.

> Mapeo legacy: `ListadoFechaPedido` → `ReporteListadoPedido` (RDLC). En el nuevo se rehace como una
> vista/reporte web; cuidar la **zona horaria** (`America/Argentina/Cordoba`), que en el legacy se
> parcheaba sumando 3 horas a mano.

## Envío vs retira

El legacy modelaba el envío como **productos** especiales (`ENVIO1`, `ENVIO2`) que se agregaban al
pedido, y un modo "Busca" (el cliente retira).

**Decidido (Erik, 17/12/2026):** el envío se modela con **zonas de reparto cargables por el admin**
(entidad `zona_envio` = nombre + precio; ver [modelo de datos](../tecnico/modelo-de-datos.md)). Se
arranca con **2–3 zonas**. Al tomar el pedido con `tipo_entrega = envio`, se **elige la zona** (por
select/autocomplete; a futuro, botones) y el costo de envío sale del **precio de la zona**. Esto
reemplaza el hack del legacy y permite cambiar precios/zonas sin tocar el catálogo de productos.

## Tickets

Al tomar/confirmar un pedido se imprimen **dos tickets** (Erik, 17/12/2026):

1. **Para el local** — la **comanda**: con qué tiene que preparar la cocina y los datos del pedido.
2. **Para el cliente** — su **comprobante** del pedido.

(El legacy también imprimía dos veces, pero sin distinguir el propósito de cada copia.)

Se imprimen al **cerrar el pedido** en el admin (como el sistema viejo, que también imprimía dos
copias).

**Sin cajón de dinero** por ahora (no hay cajón en el local), pero el diseño del ticket/impresión lo
**deja contemplado** para sumarlo más adelante (Erik, 17/12/2026).

**Entorno:** el admin corre en un **POS con Windows** con **impresora térmica** conectada (ver
[arquitectura](../tecnico/arquitectura.md)). Eso hace posible la impresión térmica (ESC/POS). **Punto
abierto:** imprimir en térmica **desde el navegador no es directo** — probablemente necesite un
**puente local** (tipo QZ Tray / agente de impresión) o impresión del navegador con CSS 80 mm. Ver
[deuda-tecnica-y-riesgos](../tecnico/deuda-tecnica-y-riesgos.md).
