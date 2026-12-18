---
name: datos-drizzle
description: Modelo de datos y capa de acceso de Verde Oliva con Drizzle ORM sobre PostgreSQL. Usala al diseñar o tocar el schema, escribir migraciones de Drizzle, armar consultas, o modelar las entidades del dominio (Producto, Pedido, DetallePedido, Usuario). También para decidir tipos (dinero, fechas), constraints, índices y la seguridad de las consultas. No la uses para UI o rutas (esa es `nextjs-react`).
---

# Datos: Drizzle + PostgreSQL

El modelo nace del dominio del legacy (`VerdeOliva/`), **rehecho** en Postgres + Drizzle. El schema SQL
viejo es referencia, no se copia: arrastra deuda que no repetimos.

## Entidades del dominio (heredadas, a modelar bien)

| Entidad | Qué es | Notas al reimplementar |
|---|---|---|
| `producto` | Ítem del menú (lomito, pizza, empanada…) | Código/ID propio, nombre, precio, ¿categoría?, ¿disponible? |
| `pedido` | Una compra | Fecha/hora, total, datos de contacto/entrega, **estado** (ver abajo), **origen** (`whatsapp` / `mostrador`) — lo carga el operador |
| `detalle_pedido` | Líneas del pedido | FK a `pedido`, producto, cantidad, precio unitario **al momento del pedido**, subtotal |
| `usuario` | Login del admin | Contraseña **hasheada** (bcrypt/argon2), rol. Lo gestiona Auth.js |
| `zona_envio` | Zona de reparto | Nombre/área y su **costo de envío**; un `pedido` con entrega referencia su zona (detalle en `docs/`). Decisión del 17/12/2026 |

## Máquina de estados del pedido (modelo de trabajo)

La web pública **no crea pedidos**: el cliente arma su pedido y lo manda **por WhatsApp** (deep link
tipo Pedix). El pedido existe en el sistema cuando **el operador lo carga** en el POS (desde el mensaje
de WhatsApp o en el mostrador). O sea: todo pedido nace **ya tomado** por el local.

```
estado: en_preparacion → listo → entregado
                  └──────── cancelado (con motivo)

origen:  whatsapp  → el operador lo carga a partir del pedido que llegó por WhatsApp
         mostrador → el cliente pidió en el local
```

- `pedido.estado`: enum `en_preparacion | listo | entregado | cancelado`. (Si querés un paso previo
  `pendiente/confirmado` para registrar lo que llega por WhatsApp antes de aceptarlo, se agrega —
  **a confirmar con Erik**.)
- `pedido.origen`: enum `whatsapp | mostrador` (se puede sumar `telefono`).
- `pedido.cancelado_motivo`: texto, nullable (solo si `cancelado`).
- Timestamps de transición para reportes (`creado_en`, etc.).

> La web pública no persiste nada del pedido: su salida es un **mensaje de WhatsApp**. No hay tabla de
> "pedidos web" ni endpoint público que escriba en la base.

## Qué NO repetir del legacy

- **Dinero como `int` de pesos enteros** → usar `numeric` (o enteros en centavos). Nunca `float`.
- **Contraseñas en texto plano** (la tabla `Usuario` vieja las guardaba así) → siempre hash.
- **Precio solo en `Producto`** → el `detalle_pedido` guarda el **precio al momento del pedido**, para
  que cambiar el precio de un producto no altere pedidos viejos.
- Stored procedures para ABMC → la lógica va en la capa de datos de la app (funciones Drizzle).

## Tipos y reglas

- **Dinero**: `numeric(10,2)` o entero en centavos. Elegí uno y documentalo; consistente en todo.
- **Fechas**: `timestamptz`. La zona de presentación es `America/Argentina/Cordoba`; guardá en UTC y
  convertí en la vista.
- **IDs**: `serial`/`identity` o UUID; definilo una vez.
- **Constraints en la base**, no solo en el código: FKs, `not null`, `check` (cantidad > 0, precio ≥ 0).
- **Índices** en lo que se consulta: pedidos por fecha, productos por disponibilidad/categoría.

## Migraciones

- Se generan y versionan con **drizzle-kit**. Quedan en el repo.
- **Nunca se aplican a producción (Railway) sin pedido explícito de Erik.** Los SQL de ejemplo de esta
  skill son borradores.
- Toda migración se puede correr en una base local/limpia antes de proponerla.

## Seguridad de las consultas

- Siempre por el ORM / consultas parametrizadas. **Nunca** SQL armado concatenando strings con input
  del usuario.
- Las funciones del data layer no exponen datos de un cliente a otro: el detalle de un pedido se busca
  por su ID + algún dato del propio cliente, no listando todo.
- El connection string (`DATABASE_URL`) vive en el servidor. Nunca llega al cliente.

## Capa de acceso

Centralizá las queries en funciones (p. ej. `lib/db/productos.ts`, `lib/db/pedidos.ts`) que los Server
Components y Server Actions consumen. No queries sueltas desperdigadas por los componentes.
