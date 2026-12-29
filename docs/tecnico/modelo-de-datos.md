# Modelo de datos

> **Última revisión:** 2026-12-29

Modelo del sistema nuevo en **PostgreSQL + Drizzle**, derivado del legacy (SQL Server) pero **rehecho**,
no copiado. El schema legacy está en [legacy/referencia.md](../legacy/referencia.md).

> **Fuente de verdad:** el schema real está en **`src/lib/db/schema.ts`** (ya scaffoldeado). Este
> documento lo refleja; **si difieren, manda el código**.

> **Ampliación (21/12/2026) — estado al 29/12.** Ya está toda en `schema.ts`: adicionales (VO-27), pago
> (VO-24), responsable, `en_camino` y horas de cada estado (VO-25), `rubros` (VO-21), `empleados` y
> `fichajes` (VO-29/30) y `configuracion` (VO-22/23, migración **0008**). La única entidad diseñada y **no
> construida** es `clientes`: la libreta se arma leyendo los pedidos.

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
        integer rubro_id FK
        integer posicion "orden en el rubro"
        integer precio_centavos
        boolean disponible
        timestamptz creado_en
        timestamptz actualizado_en
    }
    pedido {
        serial id PK
        enum estado "en_preparacion | listo | en_camino | entregado | cancelado"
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
| `rubro_id` | `integer` FK nullable | Rubro del producto (tabla `rubros`). Reemplazó al texto libre `categoria` (VO-21). |
| `posicion` | `integer` (default 0) | Orden del producto dentro de su rubro, en el menú y en el admin. |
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

> **Columnas de pago y responsable ya en `schema.ts`** (VO-24/VO-25), no tabuladas acá todavía:
> `forma_pago`, `paga_con_centavos`, `descuento_centavos`, `recargo_centavos`, `usuario_id`,
> `cancelado_por`, y los timestamps `listo_en`/`en_camino_en`/`entregado_en`/`cancelado_en`. Se
> documentan en detalle al cerrar esos tickets; mientras tanto, **manda el código**.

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
| `activa` | `boolean` (default `true`) | Si se ofrece en el menú público y al tomar el pedido. Se cambia desde la lista de zonas; un pedido que ya la usaba la conserva. |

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

## Ampliación — entidades sumadas el 21/12

> Todas están en `schema.ts` salvo `clientes`, que sigue en diseño. Convenciones: `serial` PK, dinero en
> centavos (`integer`), tiempos `timestamptz` (guardar UTC, presentar Córdoba), snapshot con FK nullable.

### `rubros` (VO-21) — reemplaza `productos.categoria`
Rubros como entidad ordenable, en vez del `varchar` libre de hoy. Destraba el aumento por rubro (VO-6)
y el orden del menú público.

| Columna | Tipo | Notas |
|---|---|---|
| `id` | `serial` PK | |
| `nombre` | `varchar(60)` **único** | Lomo, Pizza, Empanada, … |
| `posicion` | `integer` (default 0) | Orden de aparición del rubro en el menú. |
| `activo` | `boolean` (default `true`) | Ocultar un rubro sin borrarlo. |
| `creado_en` / `actualizado_en` | `timestamptz` | |

Cambios en `productos`: `rubro_id integer` FK → `rubros.id` (nullable) y
`posicion integer` (default 0, orden del producto dentro del rubro). Las migraciones
0005 y 0006 crearon la tabla y eliminaron la columna `categoria`.

### `configuracion` (VO-22 + VO-23) — fila única
Config editable del local, desde `/admin/configuracion`. **Una sola fila** (PK fija `id = 1` con `CHECK`),
creada por la migración **0008**. Mientras no se guardó nunca, la web usa los valores iniciales de
`src/lib/config-local.ts`; la landing también los usa si la base no responde.

| Columna | Tipo | Notas |
|---|---|---|
| `id` | `integer` PK | Fila única: default `1`, `CHECK (id = 1)`. |
| `nombre` | `varchar(120)` | Nombre del local. |
| `direccion` | `varchar(200)` | Dirección/zona. |
| `whatsapp` | `varchar(15)` | Destino del deep link. **Solo dígitos**, formato internacional (`5493513881552`). |
| `minimo_pedido_centavos` | `integer` (default 0) | Mínimo **global**, aplica **solo a envío**. `0` = sin mínimo. |
| `cerrado_el_dia` | `date`, nullable | Jornada en la que se marcó "Cerrado hoy". Es una fecha y no un booleano para que **se apague solo**. La jornada cambia a las 05:00, no a medianoche, porque el local cierra pasada la medianoche. |
| `horarios` | `jsonb` | Lista de 7 días (0 = domingo), cada uno con sus tramos `{ abreMin, cierraMin }` en minutos desde medianoche; `cierraMin < abreMin` = cruza medianoche (20:00–00:30 → `{abreMin:1200,cierraMin:30}`). El "¿abierto ahora?" lo calcula `estadoDeAtencion`. |
| `actualizado_en` | `timestamptz` | |

> Los textos de presentación (mapa, tagline, reparto) siguen en `config-local.ts`. El **costo de envío**
> vive por zona en `zonas_envio`, no acá.

### `clientes` — libreta editable (VO-26 MVP deriva de pedidos)
Autocaptura por teléfono para autocompletar el alta del pedido. **Dato personal** (Ley 25.326): solo
para preparar/entregar, no se expone al público. Clave natural = el teléfono.

> **Implementación (23/12):** el MVP de VO-26 **no crea esta tabla**: deriva la libreta de los
> `pedidos` pasados (agrupa por teléfono, toma nombre/dirección del más reciente) para autocompletar.
> Esta tabla es el camino para una **libreta editable** (corregir un cliente sin cargar un pedido
> nuevo) y entra en un **ticket aparte**. El diseño de abajo sigue válido para ese caso.

| Columna | Tipo | Notas |
|---|---|---|
| `id` | `serial` PK | |
| `telefono` | `varchar(40)` **único** | Clave de búsqueda (autocaptura). |
| `nombre` | `varchar(120)` nullable | Último nombre usado. |
| `direccion` | `text` nullable | Última dirección (para autocompletar envío). |
| `zona_envio_id` | `integer` FK → `zonas_envio.id`, nullable | Última zona usada (opcional). |
| `creado_en` / `actualizado_en` | `timestamptz` | |

> El `pedido` sigue guardando su **snapshot** de `cliente_nombre`/`telefono`/`direccion` (el histórico
> no cambia si después se edita la libreta). Vincular `pedido.cliente_id` FK (nullable) es **opcional**
> y se decide en el `/feature` de VO-26; no hace falta para autocompletar.

### `empleados` (VO-29) y `fichajes` (VO-30) — control horario (RRHH)
Dominio nuevo, aparte del sistema de pedidos; comparte POS. El reporte de horas (VO-31) **no agrega
tabla**: deriva las jornadas de los pares entrada/salida y exporta `.xlsx`.

`empleados`:

| Columna | Tipo | Notas |
|---|---|---|
| `id` | `serial` PK | |
| `nombre` | `varchar(120)` | |
| `activo` | `boolean` (default `true`) | |
| `pin_hash` | `text` | **PIN de 4 dígitos hasheado** (bcrypt), nunca texto plano. Se usa para fichar en el POS. |
| `usuario_id` | `integer` FK → `usuarios.id`, nullable | Vínculo **opcional** a una cuenta del admin (se puede fichar sin tener login). |
| `creado_en` / `actualizado_en` | `timestamptz` | |

`fichajes` (marcas crudas; las jornadas se derivan, no se guardan). Enum nuevo `tipo_fichaje` =
`entrada` \| `salida`:

| Columna | Tipo | Notas |
|---|---|---|
| `id` | `serial` PK | |
| `empleado_id` | `integer` FK → `empleados.id` | |
| `tipo` | `enum tipo_fichaje` | `entrada` \| `salida`. |
| `momento` | `timestamptz` (default `now()`) | Marca cruda. Presentación en zona Córdoba. |
| `corregido` | `boolean` (default `false`) | `true` si el admin la insertó/editó. |
| `corregido_por` | `integer` FK → `usuarios.id`, nullable | Quién corrigió (auditoría). |
| `creado_en` | `timestamptz` | |

> **Derivar jornadas:** emparejar `entrada`→`salida` por empleado en orden temporal, en zona Córdoba,
> contemplando turnos que **cruzan medianoche** (como el horario de atención). Una `entrada` sin
> `salida` queda como jornada abierta/incompleta y la corrige el admin. El reporte mensual (VO-31)
> suma horas por empleado y exporta a Excel para la liquidación.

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
| Rubro | prefijo del nombre (`LIKE`) | tabla `rubros` + `rubro_id` | no romper al renombrar |
| Contraseña | texto plano | hash (Auth.js) | seguridad |
| Envío | "producto" ENVIO1/2 | `entrega_domicilio` + entidad `zonas_envio` | zonas cargables por el admin |
| Origen del pedido | solo operador | `origen` whatsapp/mostrador/telefono | el pedido web llega por WhatsApp |
| Roles | `Identificacion` 0/1 | enum `rol` (`admin`/`operador`) | roles explícitos |
| Detalle | snapshot (bien) | snapshot (se mantiene) | histórico estable |

Detalle de por qué cada cambio, en [deuda-tecnica-y-riesgos.md](deuda-tecnica-y-riesgos.md).
