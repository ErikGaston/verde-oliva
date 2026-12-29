# Glosario

> **Última revisión:** 2026-12-29

Términos del dominio de Verde Oliva, tal como aparecen en el legacy y como se usan en el sistema nuevo.

## Entidades

- **Producto** — Un ítem del menú: código, nombre (`Comida` en el legacy), rubro/categoría y precio.
  En el nuevo se agrega **disponibilidad** (flag para el catálogo público).
- **Pedido** — Una venta / orden. Cabecera con fecha-hora, tipo de entrega, datos del cliente y monto
  total. Lo puede crear el **cliente** (web) o el **local** (admin).
- **Detalle de pedido** (`DetallePedido`) — Cada línea de un pedido: producto, cantidad, precio
  unitario y subtotal. Guarda el **nombre y precio al momento de la venta** (una "foto"), no una
  referencia viva al producto.
- **Usuario** — Cuenta del staff para entrar al admin. En el nuevo lo maneja Auth.js, con contraseña
  hasheada. Tiene un **rol** (ver abajo).

## Roles

- **Cliente** — Quien pide desde la web pública. **No se loguea ni es usuario del sistema** (por
  ahora): el término sirve para nombrarlo en los flujos.
- **Administrador** (`admin`) — Staff con acceso completo al dashboard: productos, precios, zonas de
  envío, reportes y usuarios. Hace todo lo del operador y además configura el sistema.
- **Operador** (`operador`) — Staff que **toma los pedidos** (carga, modifica, cambia estado) e
  **imprime los tickets**. Es el rol por defecto de un usuario nuevo.

## Entrega

- **Envío** — El pedido se lleva al domicilio del cliente. Se cobra según la **zona de envío** (ver
  abajo). El legacy lo modelaba como "productos" `ENVIO1`/`ENVIO2`; el nuevo usa **zonas cargables**.
- **Retira / "Busca"** — El cliente pasa a buscar el pedido por el local. Sin costo de envío. Hora de
  salida estimada del legacy: **+20 min**.
- **Hora de salida** — Estimación de cuándo sale/está listo el pedido, impresa en el ticket (en el
  legacy: +20 min si retira, +40 min si se envía).
- **Zona de envío** — Área de reparto con un **precio** propio, cargable por el admin (entidad
  `zona_envio`). Al tomar un envío se elige la zona y el `costo_envio` sale de ahí.
- **Hora pedida** — Hora para la que el cliente quiere el pedido (opcional). En el pedido web viaja en
  el mensaje de WhatsApp.

## Rubros / categorías de producto

El local agrupa su menú en rubros. En el **legacy** el rubro **no era una columna**: se deducía del
**prefijo del nombre** del producto (`Comida`) con consultas `LIKE`. Esta es la particularidad más
importante a entender del sistema viejo.

| Rubro | Prefijo en el nombre (legacy) | Ejemplo |
|---|---|---|
| Lomos | `Lomo%` | `Lomo Completo` |
| Pizzas | `P.%` | `P. Muzzarella` |
| Media pizza | `Media P.%` | `Media P. Napolitana` |
| Empanadas | `Emp%`, `Doc.%`, `Media D%` | `Emp. Carne`, `Doc. Empanadas` |
| Hamburguesas | `Hamb%` | `Hamb. Completa` |
| Promos | `PROMO%` | `PROMO Familiar` |
| Menú | `MENU%` | `MENU del día` |
| Bebidas | `Beb.%` | `Beb. Gaseosa 1.5L` |
| Envío | `ENVIO1`, `ENVIO2` | costo de envío por zona |
| Otros | lo que no cae en ninguno de arriba | — |

> **En el sistema nuevo esto se reemplaza por la entidad `rubros`** (tabla propia; `productos.rubro_id`
> es FK, VO-21). El esquema de prefijos del legacy es frágil (renombrar un producto lo recategoriza) y
> es una de las lecciones a no repetir (ver [deuda-tecnica-y-riesgos](../tecnico/deuda-tecnica-y-riesgos.md)).
> La tabla de arriba sirve para **migrar** el catálogo viejo: el prefijo dice en qué rubro va cada producto.

## Dinero

- **Costo unitario / precio** — Precio de un producto. En el legacy era `int` (pesos enteros, sin
  centavos). En el nuevo: **entero en centavos** (o `numeric`), nunca `float` (regla del proyecto).
- **Costo total / subtotal** — `cantidad × precio unitario` de una línea.
- **Monto total** — Suma de los subtotales del pedido.
- **Paga / vuelto** — Cuánto entrega el cliente; sirve para calcular el vuelto en el ticket. No es un
  medio de pago registrado.

## Otros

- **Ticket** — Comprobante interno (no fiscal) que se imprime para el cliente y/o la cocina. El legacy
  lo imprimía **dos veces**.
- **Cajón de dinero** — Caja registradora física; el legacy la abría con un comando ESC/POS al
  finalizar la venta. En el nuevo **no hay cajón por ahora**; queda contemplado para el futuro.
- **Rotisería** — El rubro del local: comida rápida / para llevar (lomos, pizzas, empanadas, etc.).
