# Modelo de datos

> **Última revisión:** 2026-12-21

Modelo del sistema nuevo en **PostgreSQL + Drizzle**, derivado del legacy (SQL Server) pero **rehecho**,
no copiado. El schema legacy está en [legacy/referencia.md](../legacy/referencia.md).

> **Fuente de verdad:** el schema real está en **`src/lib/db/schema.ts`** (ya scaffoldeado). Este
> documento lo refleja; **si difieren, manda el código**.

> ⚠️ **Ampliación planificada (21/12/2026), aún NO en el schema.** La decisión del 21/12 agrega
> entidades y columnas que todavía no están en `schema.ts`: nuevas entidades `configuracion`
> (incluye `minimo_pedido_centavos` —global, aplica solo a envío— y `cerrado_manual` boolean para el
> "cerrado hoy"), `rubros`, `clientes`, `adicionales`; en `productos` `rubro_id` + `posicion`; en
> `pedidos` `usuario_id`, `forma_pago` (`efectivo`/`transferencia`/`tarjeta`), `paga_con_centavos`,
> `descuento_centavos`, `recargo_centavos`, `cancelado_por` y timestamps por estado; y el enum de
> estado suma `en_camino`. Cada una se implementa en su ticket (VO-21…VO-28, ver
> [`PRIORIDAD.md`](../../PRIORIDAD.md)) y se documenta acá al construirla. El detalle está en
> [../producto/modulos.md](../producto/modulos.md) § "Ampliación de alcance".
>
> **Control horario / fichaje (RRHH, 21/12/2026, VO-29…VO-31):** entidades nuevas `empleado`
> (`nombre`, `activo`, `pin_hash` —PIN de 4 dígitos hasheado, nunca en texto plano—, `usuario_id`
> opcional) y `fichaje` (empleado, tipo `entrada`/`salida`, momento `timestamptz`). Las jornadas se
> derivan de los pares; el reporte de horas mensual se **exporta a Excel `.xlsx`**. Ver
> [../producto/modulos.md](../producto/modulos.md) § 11.

## Diagrama

```mermaid
erDiagram
    producto ||--o{ detalle_pedido : "aparece en"
    pedido ||--o{ detalle_pedido : "se compone de"
    zona_envio ||--o{ pedido : "aplica a (si envío)"
    producto {
        serial id PK
        varchar nombre
        text descripcion
        varchar categoria "rubro"
        integer precio_centavos
        boolean disponible
        timestamptz creado_en
        timestamptz actualizado_en
    }
    pedido {
        serial id PK
        enum estado "en_preparacion | listo | entregado | cancelado"
        enum origen "whatsapp | mostrador | telefono"
        varchar cliente_nombre
        varchar cliente_telefono
        boolean entrega_domicilio
        text direccion "si envío"
        integer zona_envio_id FK "si envío"
        integer total_centavos
        text notas
        timestamptz creado_en
        timestamptz actualizado_en
    }
    zona_envio {
        serial id PK
        varchar nombre
        integer costo_envio_centavos
        boolean activa
    }
    detalle_pedido {
        serial id PK
        integer pedido_id FK
        integer producto_id FK "nullable (snapshot)"
        varchar nombre_producto "snapshot"
        integer cantidad
        integer precio_unitario_centavos "snapshot"
        integer subtotal_centavos
    }
    usuario {
        serial id PK
        varchar nombre
        varchar email UK
        text password_hash
        enum rol "admin | operador"
        timestamptz creado_en
    }
```

## Entidades

### `productos`
Catálogo. Lo gestiona el **admin**; lo consume el catálogo público.

| Columna | Tipo | Notas |
|---|---|---|
| `id` | `serial` PK | **Autogenerado** (no manual como el legacy). |
| `nombre` | `varchar(120)` | Nombre visible del producto. |
| `descripcion` | `text` nullable | Descripción opcional. |
| `categoria` | `varchar(60)` nullable | **Rubro** (lomo, pizza, empanada, etc.) como texto. Reemplaza el prefijo del nombre del legacy. No es enum: se arranca flexible. |
| `precio_centavos` | `integer` | Nunca `float`. Ver "Dinero". |
| `disponible` | `boolean` (default `true`) | Si se muestra/puede pedirse en el catálogo público. |
| `creado_en` / `actualizado_en` | `timestamptz` | Auditoría. |

### `pedidos`
Cabecera de la orden. **La carga el local** (admin); la web pública no escribe acá.

| Columna | Tipo | Notas |
|---|---|---|
| `id` | `serial` PK | Autogenerado. |
| `estado` | `enum` (default `en_preparacion`) | `en_preparacion → listo → entregado`, más `cancelado`. |
| `origen` | `enum` | Cómo **llegó** el pedido: `whatsapp` \| `mostrador` \| `telefono`. Nuevo respecto del legacy. |
| `cliente_nombre` | `varchar(120)` nullable | Dato personal. |
| `cliente_telefono` | `varchar(40)` nullable | Dato personal. |
| `entrega_domicilio` | `boolean` (default `false`) | `true` = envío a domicilio, `false` = retira. (Reemplaza el "producto" ENVIO del legacy.) |
| `direccion` | `text` nullable | Solo si `entrega_domicilio = true`. Dato personal. |
| `zona_envio_id` | `integer` FK → `zonas_envio.id`, nullable | Solo si hay envío. La zona se elige al tomar el pedido. |
| `total_centavos` | `integer` (default 0) | Total del pedido (subtotales + envío). Queda **congelado** en el registro. |
| `notas` | `text` nullable | Aclaraciones del pedido. |
| `creado_en` / `actualizado_en` | `timestamptz` | `now()`. Presentación en `America/Argentina/Cordoba`. |

> **El pedido web = por WhatsApp.** La cara pública **no escribe** en `pedidos`: arma el mensaje y lo
> manda por WhatsApp (deep link). Los registros los **carga el operador** desde el admin: de mostrador,
> teléfono o **transcribiendo lo que llegó por WhatsApp** (decidido, Erik 18/12/2026). Entra directo
> como `en_preparacion`, sin estado previo "pendiente/confirmado".
>
> **La hora que pide el cliente no se persiste**: viaja dentro del mensaje de WhatsApp (por eso no hay
> columna de hora en `pedidos`).

### `detalles_pedido`
Líneas del pedido. Guarda una **foto** del producto al momento de la venta (como el legacy, que esto lo
hacía bien): el histórico no cambia si después se edita o borra el producto.

| Columna | Tipo | Notas |
|---|---|---|
| `id` | `serial` PK | (El legacy usaba PK compuesta manual.) |
| `pedido_id` | `integer` FK → `pedidos.id` | `on delete cascade`. |
| `producto_id` | `integer` FK → `productos.id`, nullable | Referencia al producto (opcional, por el snapshot). |
| `nombre_producto` | `varchar(120)` | Snapshot del nombre. |
| `cantidad` | `integer` | > 0. |
| `precio_unitario_centavos` | `integer` | Snapshot del precio. |
| `subtotal_centavos` | `integer` | `cantidad × precio_unitario`. |

### `zonas_envio`
Zonas de reparto, **cargables por el admin** (decisión de Erik, 17/12/2026). Reemplazan el hack del
legacy (que modelaba el envío como "productos" `ENVIO1`/`ENVIO2`). Se arranca con 2–3 zonas.

| Columna | Tipo | Notas |
|---|---|---|
| `id` | `serial` PK | |
| `nombre` | `varchar(120)` | Nombre del lugar/zona (ej. "Centro", "Mi Valle"). |
| `costo_envio_centavos` | `integer` (default 0) | Costo del envío a esa zona. |
| `activa` | `boolean` (default `true`) | Si se ofrece al tomar el pedido. |

> En el pedido, la zona se elige por **select/autocomplete** (a futuro, botones). El costo de la zona
> entra en el `total_centavos` del pedido al cerrarlo; cambiar el costo de una zona después **no**
> altera pedidos ya registrados (el total quedó guardado).

### `usuarios` (staff del admin)
Cuentas del staff para el panel. La autenticación la maneja **Auth.js**.

| Columna | Tipo | Notas |
|---|---|---|
| `id` | `serial` PK | |
| `nombre` | `varchar(120)` | |
| `email` | `varchar(160)` **único** | Identificador de login. |
| `password_hash` | `text` | **Hasheada** (bcrypt/argon2). Nunca texto plano como el legacy. |
| `rol` | `enum` (default `operador`) | **`admin`** (administrador: todo el dashboard, precios, productos, zonas, reportes, usuarios) o **`operador`** (toma y gestiona pedidos, imprime tickets). Ver [roles](../producto/vision-general.md#actores). |

> Auth.js, según el adapter que se use, puede requerir tablas propias (`users`, `accounts`,
> `sessions`…). Eso lo define la config de Auth.js al implementarse.

## Dinero (regla dura del proyecto)

- **Nunca `float`.** Todos los montos son **enteros en centavos**. El legacy usaba `int` de **pesos
  enteros** (sin centavos) y `float` en partes de la UI: inconsistencia a no repetir.
- Mostrar en pesos se hace solo en la capa de presentación (dividir por 100, formato local).

## Fechas y zona horaria

- Columnas de tiempo como **`timestamptz`**; guardar en UTC, **presentar** en
  `America/Argentina/Cordoba`.
- **Nunca** calcular "hoy" con `toISOString()` (da UTC y corre el día). El reporte por fecha del legacy
  parcheaba esto sumando 3 horas a mano: en el nuevo se maneja la zona explícitamente.

## Cambios respecto del legacy (resumen)

| Tema | Legacy | Nuevo | Por qué |
|---|---|---|---|
| IDs | manuales (`MAX+1`) | autogenerados (`serial`) | evita carrera y el crash con tabla vacía |
| Dinero | `int` pesos / `float` | centavos (`integer`) | precisión y consistencia |
| Rubro | prefijo del nombre (`LIKE`) | columna `categoria` | no romper al renombrar |
| Contraseña | texto plano | hash (Auth.js) | seguridad |
| Envío | "producto" ENVIO1/2 | `entrega_domicilio` + entidad `zonas_envio` | zonas cargables por el admin |
| Origen del pedido | solo operador | `origen` whatsapp/mostrador/telefono | el pedido web llega por WhatsApp |
| Roles | `Identificacion` 0/1 | enum `rol` (`admin`/`operador`) | roles explícitos |
| Detalle | snapshot (bien) | snapshot (se mantiene) | histórico estable |

Detalle de por qué cada cambio, en [deuda-tecnica-y-riesgos.md](deuda-tecnica-y-riesgos.md).
