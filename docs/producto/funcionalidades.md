# Funcionalidades

> **Última revisión:** 2026-12-29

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
1. Elige productos y cantidades, con **adicionales** si quiere (arma el pedido, con su total calculado).
2. Indica **cómo lo recibe**: **envío** (a domicilio, eligiendo su **zona**, que define el costo) o
   **retira** en el local. Si no hay zonas cargadas, el envío queda "a confirmar". Con envío se aplica el
   **mínimo de pedido**, si está configurado.
3. Deja sus **datos de contacto** (nombre, teléfono y, si es envío, dirección) y, si quiere, una
   **hora** para el pedido (opcional).
4. **Envía el pedido**: el sistema abre WhatsApp con el pedido ya escrito en el mensaje (incluida la
   hora, si la indicó), dirigido al número del local (**deep link `wa.me`**, sin API de WhatsApp). Sin
   pago online; **paga al recibir**.

> **Decidido (Erik, 18/12/2026):** al recibir el pedido por WhatsApp, el **operador lo carga en el
> admin** (entra como `en_preparacion`, con `origen = whatsapp`), para imprimir los tickets y que
> cuente en los reportes. Ver [decisiones](../decisiones/README.md) (D10).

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

El operador no solo da de alta: **administra el pedido durante toda su vida**. Acciones:

- **Nuevo pedido** (alta): elegir productos por rubro, cantidades, entrega (envío/retira + zona), datos
  del cliente, notas; el total se calcula solo. Sirve para el pedido de mostrador/teléfono y para
  **transcribir el que llegó por WhatsApp** (`origen` lo distingue).
- **Ver / listar pedidos**, con **búsqueda y filtro** por fecha, estado y origen.
- **Ver el detalle** de un pedido (ítems, totales, datos de contacto, estado, origen).
- **Editar** un pedido: agregar/quitar ítems, cambiar cantidades, datos, zona/entrega o notas; el total
  se recalcula. Permitido mientras el pedido no esté `entregado` ni `cancelado`.
- **Cambiar el estado**: avanzar el ciclo **`en_preparacion → listo → entregado`**. Es la acción más
  usada en la hora pico.
- **Cancelar** un pedido: lo marca `cancelado` (no lo borra). Sale del flujo activo pero **queda en el
  histórico** y no descuadra los reportes. Es la forma normal de "dar de baja" un pedido.
- **Eliminar** (borrado real): **reservado para un error de carga** (un pedido recién tipeado mal), no
  para el uso diario. Borrar un pedido viejo falsea el total vendido; para eso está **cancelar**.
- **Reimprimir los tickets** (comanda / comprobante) de un pedido ya cargado.
- **Enterarse de los nuevos**: la lista se actualiza sola cada 15 segundos y, si el aviso está activado en
  esa terminal, suena al entrar un pedido.

> **Cancelar vs. eliminar** (Erik, 18/12/2026): el uso normal es **cancelar** (estado `cancelado`,
> conserva histórico). El **eliminar** del legacy (borrado físico, `EliminarPedido`) se deja solo para
> corregir un error de carga. Ver [decisiones](../decisiones/README.md) (D11).
>
> Mapeo legacy: `RegistrarPedido`, `ModificarPedido`, `ConsultarPedido`, `EliminarPedido` — más el
> **cambio de estado**, que el legacy no tenía explícito.

### Gestión de productos (ABMC)
- **Alta / baja / modificación / consulta** de productos (nombre, rubro, precio, disponibilidad).
- **Aumento de precios por rubro**: subir un monto a todos los productos de una categoría (el legacy
  lo hacía con `ActualizarProductoGrupo`).

> Mapeo legacy: `RegistrarProducto`, `ActualizarProducto`, `EliminarProducto`, `ConsultarProducto`.

### Consulta por fecha y reportes
- **Listado de pedidos por rango de fechas** con el **total vendido** del período, ticket promedio,
  % de cancelados, horas pico, productos más vendidos y ventas por rubro, origen y zona. Solo `admin`.
- **Exportar a Excel** (`.xlsx`) lo que se está viendo.

> Mapeo legacy: `ListadoFechaPedido` → `ReporteListadoPedido` (RDLC). En el nuevo se rehace como una
> vista/reporte web; cuidar la **zona horaria** (`America/Argentina/Cordoba`), que en el legacy se
> parcheaba sumando 3 horas a mano.

### Rubros, adicionales y configuración del local
Solo `admin`.
- **Rubros:** crear, renombrar, ordenar, ocultar y borrar (si no tienen productos). El orden es el del menú.
- **Adicionales:** lista global con precio; se pueden desactivar sin borrarlos.
- **Configuración:** nombre, dirección, WhatsApp que recibe los pedidos, mínimo de pedido, "Cerrado hoy" y
  los horarios de los 7 días. Lo que se guarda se ve en la landing, el menú y los tickets.

## Envío vs retira

El legacy modelaba el envío como **productos** especiales (`ENVIO1`, `ENVIO2`) que se agregaban al
pedido, y un modo "Busca" (el cliente retira).

**Decidido (Erik, 17/12/2026):** el envío se modela con **zonas de reparto cargables por el admin**
(entidad `zona_envio` = nombre + precio; ver [modelo de datos](../tecnico/modelo-de-datos.md)). Se
arranca con **2–3 zonas**. Al tomar un pedido **con envío** (`entrega_domicilio = true`), se **elige la
zona** (por select/autocomplete; a futuro, botones) y el costo de envío sale del **precio de la zona**.
Esto reemplaza el hack del legacy y permite cambiar precios/zonas sin tocar el catálogo de productos.

## Tickets

Al tomar/confirmar un pedido se imprimen **dos tickets** (Erik, 17/12/2026):

1. **Para el local** — la **comanda**: con qué tiene que preparar la cocina y los datos del pedido.
2. **Para el cliente** — su **comprobante** del pedido.

(El legacy también imprimía dos veces, pero sin distinguir el propósito de cada copia.)

Se imprimen al **cerrar el pedido** en el admin (como el sistema viejo, que también imprimía dos
copias).

**Sin cajón de dinero** por ahora (no hay cajón en el local), pero el diseño del ticket/impresión lo
**deja contemplado** para sumarlo más adelante (Erik, 17/12/2026).

**Entorno:** el admin corre en un **POS con Windows** con **impresora térmica (tickeadora) instalada**
(ver [arquitectura](../tecnico/arquitectura.md)). Los tickets se imprimen **desde el dashboard** hacia
esa impresora; requisito de puesta en marcha: **instalar la tickeadora**. **Punto abierto (técnico):**
el *cómo* exacto — impresión del navegador con CSS 80 mm vs un agente/puente local para que salga
directo sin diálogo. Ver [deuda-tecnica-y-riesgos](../tecnico/deuda-tecnica-y-riesgos.md).
