# Modelo de datos

> **Última revisión:** 2026-12-17

Modelo del sistema nuevo en **PostgreSQL + Drizzle**, derivado del legacy (SQL Server) pero **rehecho**,
no copiado. El schema legacy está en [legacy/referencia.md](../legacy/referencia.md); acá va el modelo
nuevo y las decisiones de migración.

> **Decidido:** las entidades (**Producto**, **Pedido** + **DetallePedido**, **Usuario**), PostgreSQL
> y Drizzle.
> **Propuesta / a validar:** los nombres y tipos exactos de columnas de abajo. El schema Drizzle real
> lo fija la sesión que implementa `src/db/schema.ts`; esto es el modelo conceptual que debe cumplir.

## Diagrama

```mermaid
erDiagram
    producto ||--o{ detalle_pedido : "aparece en"
    pedido ||--o{ detalle_pedido : "se compone de"
    zona_envio ||--o{ pedido : "aplica a (si envío)"
    producto {
        bigserial id PK
        text nombre
        enum categoria
        integer precio "centavos"
        boolean disponible
        timestamptz created_at
    }
    pedido {
        bigserial id PK
        enum origen "whatsapp | mostrador"
        enum tipo_entrega "envio | retira"
        enum estado "a definir"
        text cliente_nombre
        text cliente_telefono
        text direccion "si es envío"
        bigint zona_envio_id FK "si envío"
        timestamptz hora_pedida "opcional"
        integer monto_total "centavos"
        timestamptz creado_en
    }
    zona_envio {
        bigserial id PK
        text nombre
        integer precio "centavos"
        boolean activo
    }
    detalle_pedido {
        bigserial id PK
        bigint pedido_id FK
        bigint producto_id FK "nullable (snapshot)"
        text nombre "snapshot"
        integer cantidad
        integer precio_unitario "centavos, snapshot"
        integer subtotal "centavos"
    }
    usuario {
        bigserial id PK
        text nombre
        text password_hash
        enum rol "a definir"
    }
```

## Entidades

### `producto`
Catálogo. Lo gestiona el admin; lo consume el catálogo público.

| Columna | Tipo (propuesto) | Notas |
|---|---|---|
| `id` | `bigserial` PK | **Autogenerado** (no manual como el legacy). |
| `nombre` | `text` | Nombre visible del producto. |
| `categoria` | `enum` | **Rubro explícito** (lomo, pizza, media_pizza, empanada, hamburguesa, promo, menu, bebida, otros). Reemplaza el prefijo del nombre del legacy. |
| `precio` | `integer` (centavos) | Nunca `float`. Ver "Dinero". |
| `disponible` | `boolean` | Si se muestra/puede pedirse en el catálogo público. |
| `created_at` / `updated_at` | `timestamptz` | Auditoría. |

### `pedido`
Cabecera de la orden. La puede crear el **cliente** (web) o el **local** (admin).

| Columna | Tipo (propuesto) | Notas |
|---|---|---|
| `id` | `bigserial` PK | Autogenerado. |
| `origen` | `enum` | Cómo **llegó** el pedido al local: `whatsapp` (lo armó el cliente en la web y lo mandó) \| `mostrador` (posible `telefono`). Nuevo respecto del legacy. Ver nota de WhatsApp. |
| `tipo_entrega` | `enum` | `envio` \| `retira`. Reemplaza los "productos" ENVIO del legacy. |
| `estado` | `enum` | **A definir** (ver abajo). |
| `cliente_nombre` | `text` | Dato personal. |
| `cliente_telefono` | `text` | Dato personal. |
| `direccion` | `text` nullable | Solo si `tipo_entrega = envio`. Dato personal. |
| `zona_envio_id` | `bigint` FK → `zona_envio.id`, nullable | Solo si `tipo_entrega = envio`. La zona se elige al tomar el pedido. |
| `costo_envio` | `integer` (centavos) | Snapshot del precio de la zona al momento; 0 si retira. |
| `hora_pedida` | `timestamptz` nullable | Hora para la que el cliente pide el pedido (opcional). En el pedido web **viaja en el mensaje de WhatsApp** (la web no persiste). |
| `monto_total` | `integer` (centavos) | Suma de subtotales (+ envío). |
| `nota` | `text` nullable | Aclaraciones del pedido. |
| `creado_en` | `timestamptz` | `now()`. Zona de presentación: `America/Argentina/Cordoba`. |

> **Pedido web = por WhatsApp.** La cara pública **no escribe** en la tabla `pedido`: arma el pedido y
> lo manda por WhatsApp (deep link). Los registros de `pedido` son los que **carga el local** desde el
> admin (de mostrador, teléfono o transcribiendo lo que llegó por WhatsApp). Que el local cargue o no
> el pedido de WhatsApp está **a definir** (ver [visión general](../producto/vision-general.md)).
>
> **`estado`** (alineado con la skill `datos-drizzle`): `en_preparacion → listo → entregado`, más
> `cancelado`. **A confirmar con Erik:** si quiere un paso previo `pendiente`/`confirmado` para
> registrar lo que llega por WhatsApp antes de aceptarlo.

### `detalle_pedido`
Líneas del pedido. Guarda una **foto** del producto al momento de la venta (como el legacy, que esto
lo hacía bien): así el histórico no cambia si después se edita o borra el producto.

| Columna | Tipo (propuesto) | Notas |
|---|---|---|
| `id` | `bigserial` PK | (El legacy usaba PK compuesta manual.) |
| `pedido_id` | `bigint` FK → `pedido.id` | `on delete cascade`. |
| `producto_id` | `bigint` FK → `producto.id`, nullable | Referencia al producto (opcional, por el snapshot). |
| `nombre` | `text` | Snapshot del nombre. |
| `cantidad` | `integer` | > 0. |
| `precio_unitario` | `integer` (centavos) | Snapshot del precio. |
| `subtotal` | `integer` (centavos) | `cantidad × precio_unitario`. |

### `zona_envio`
Zonas de reparto, **cargables por el admin** (decisión de Erik, 17/12/2026). Reemplazan el hack del
legacy (que modelaba el envío como "productos" `ENVIO1`/`ENVIO2`). Al 17/12/2026 se arranca con 2–3
zonas.

| Columna | Tipo (propuesto) | Notas |
|---|---|---|
| `id` | `bigserial` PK | |
| `nombre` | `text` | Nombre del lugar/zona (ej. "Centro", "Mi Valle"). |
| `precio` | `integer` (centavos) | Costo del envío a esa zona. |
| `activo` | `boolean` | Si se ofrece al tomar el pedido. |

> En el pedido, la zona se elige por **select/autocomplete** (a futuro, botones) y el `costo_envio` se
> toma del `precio` de la zona (snapshot).

### `usuario` (admin)
Cuentas del staff para el panel. Gestionadas por **Auth.js**.

| Columna | Tipo (propuesto) | Notas |
|---|---|---|
| `id` | `bigserial` PK | |
| `nombre` / `email` | `text` | Identificador de login. |
| `password_hash` | `text` | **Hasheada** (bcrypt/argon2). Nunca texto plano como el legacy. |
| `rol` | `enum` | **A definir** si hay más de un rol (admin/cajero, como el legacy). |

> Auth.js, según el proveedor/adapter que se use (p. ej. el adapter de Drizzle), puede requerir
> tablas propias (`users`, `accounts`, `sessions`, `verification_tokens`). Eso lo define la config de
> Auth.js al implementarse.

## Dinero (regla dura del proyecto)

- **Nunca `float`.** Todos los montos son **enteros en centavos** (`integer`/`bigint`) o `numeric` en
  Postgres. El legacy usaba `int` de **pesos enteros** (sin centavos) y `float` en partes de la UI:
  inconsistencia a no repetir.
- Mostrar en pesos se hace solo en la capa de presentación (dividir por 100, formato local).

## Fechas y zona horaria

- Columnas de tiempo como **`timestamptz`**; guardar en UTC, **presentar** en
  `America/Argentina/Cordoba`.
- **Nunca** calcular "hoy" con `toISOString()` (da UTC y corre el día). El reporte por fecha del
  legacy parcheaba esto sumando 3 horas a mano: en el nuevo se maneja la zona explícitamente.

## Cambios respecto del legacy (resumen)

| Tema | Legacy | Nuevo | Por qué |
|---|---|---|---|
| IDs | manuales (`MAX+1`) | autogenerados por la base | evita carrera y el crash con tabla vacía |
| Dinero | `int` pesos / `float` | centavos (`integer`) | precisión y consistencia |
| Rubro | prefijo del nombre (`LIKE`) | columna `categoria` (enum) | no romper al renombrar |
| Contraseña | texto plano | hash (Auth.js) | seguridad |
| Envío | "producto" ENVIO1/2 | entidad `zona_envio` (nombre + precio) + `tipo_entrega` | zonas cargables por el admin |
| Origen del pedido | solo operador | `origen` whatsapp/mostrador | el pedido web llega por WhatsApp |
| Detalle | snapshot (bien) | snapshot (se mantiene) | histórico estable |

Detalle de por qué cada cambio, en [deuda-tecnica-y-riesgos.md](deuda-tecnica-y-riesgos.md).
