# Modelo de datos

> **Última revisión:** 2026-12-23

Modelo del sistema nuevo en **PostgreSQL + Drizzle**, derivado del legacy (SQL Server) pero **rehecho**,
no copiado. El schema legacy está en [legacy/referencia.md](../legacy/referencia.md).

> **Fuente de verdad:** el schema real está en **`src/lib/db/schema.ts`** (ya scaffoldeado). Este
> documento lo refleja; **si difieren, manda el código**.

> **Ampliación (21/12/2026) — estado al 23/12.** Parte ya está en `schema.ts` y parte sigue en diseño:
> - **Ya en el schema** (código manda): `adicionales` + `detalle_adicionales` (VO-27); en `pedidos`
>   `forma_pago` (`efectivo`/`transferencia`/`tarjeta`), `paga_con_centavos`, `descuento_centavos`,
>   `recargo_centavos`, `total_centavos` (VO-24), `usuario_id`/`cancelado_por` + timestamps por
>   transición (VO-25); el enum `estado_pedido` suma `en_camino` (VO-25).
> - **Aún en diseño, no en el schema:** `rubros` (+`productos.rubro_id`/`posicion`), `configuracion`
>   (+`horarios` jsonb), `clientes`, `empleados`, `fichajes`. Especificadas abajo en
>   **"Ampliación — entidades en diseño"**. Cada una se implementa en su ticket (ver
>   [`PRIORIDAD.md`](../../PRIORIDAD.md)); **hasta VO-1 no se aplican a ninguna base**. Detalle de
>   producto en [../producto/modulos.md](../producto/modulos.md) § "Ampliación de alcance" y § 11
>   (fichaje).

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
| `categoria` | `varchar(60)` nullable | **Rubro** (lomo, pizza, empanada, etc.) como texto. Reemplaza el prefijo del nombre del legacy. No es enum: se arranca flexible. **VO-21 lo migra a `rubro_id`** (entidad `rubros` + `posicion`; ver "Ampliación"). |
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

## Ampliación — entidades en diseño (aún no en `schema.ts`)

> **Estado al 23/12/2026.** Diseño de las entidades de la ampliación (21/12) que **todavía no están en
> el schema**. Es el "arranca el diseño" (Erik, 23/12): cada una se implementa en su ticket vía
> `/feature`, y **hasta VO-1 no se aplica a ninguna base**. Convenciones alineadas a `schema.ts`:
> `serial` PK, dinero en centavos (`integer`), tiempos `timestamptz` (guardar UTC, presentar Córdoba),
> snapshot con FK nullable. Lo que **ya** está en el schema (adicionales, pago y responsable del
> pedido, `en_camino`) no se rediseña acá.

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

Cambios en `productos`: `rubro_id integer` FK → `rubros.id` (**nullable durante la migración**) y
`posicion integer` (default 0, orden del producto dentro del rubro). **Migración de datos:** crear un
`rubro` por cada valor distinto de `categoria`, backfillear `rubro_id`, y recién **en una migración
posterior** deprecar/eliminar `categoria` (no se borra en la misma que la crea: es dato vivo).

### `configuracion` (VO-22 + VO-23) — fila única
Config editable del local. Hoy vive fija en `src/lib/config-local.ts`; VO-22 la hace editable y VO-1
la persiste. **Una sola fila** (patrón: PK fija `id = 1` con `CHECK`). Campos alineados a
`src/lib/validaciones/config.ts` y al tipo `HorarioSemanal` de `src/lib/horarios.ts`.

| Columna | Tipo | Notas |
|---|---|---|
| `id` | `integer` PK | Fila única: default `1`, `CHECK (id = 1)`. |
| `nombre` | `varchar(120)` | Nombre del local. |
| `direccion` | `varchar(200)` | Dirección/zona. |
| `whatsapp` | `varchar(15)` | Destino del deep link. **Solo dígitos**, formato internacional (`5493513881552`). |
| `minimo_pedido_centavos` | `integer` (default 0) | Mínimo **global**, aplica **solo a envío**. |
| `cerrado_hoy` | `boolean` (default `false`) | Override manual: fuerza "cerrado" aunque el horario diga abierto. *(En el código: `cerradoHoy`.)* |
| `horarios` | `jsonb` | `HorarioSemanal`: objeto por día `0..6` (0=domingo) → lista de tramos `{ abreMin, cierraMin }` en minutos desde medianoche; `cierraMin < abreMin` = cruza medianoche (ej. 20:00–00:30 → `{abreMin:1200,cierraMin:30}`). El "¿abierto ahora?" lo calcula `estadoDeAtencion`, **no** se guarda un booleano. |
| `actualizado_en` | `timestamptz` | |

> Los datos presentacionales de `config-local.ts` que **no** valida VO-22 (mapaUrl, tagline, detalle
> de horario, texto de reparto) quedan por ahora en código; si se quieren editables, se suman como
> columnas acá. El **costo de envío real** ya vive por zona en `zonas_envio`, no acá.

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
| Rubro | prefijo del nombre (`LIKE`) | columna `categoria` | no romper al renombrar |
| Contraseña | texto plano | hash (Auth.js) | seguridad |
| Envío | "producto" ENVIO1/2 | `entrega_domicilio` + entidad `zonas_envio` | zonas cargables por el admin |
| Origen del pedido | solo operador | `origen` whatsapp/mostrador/telefono | el pedido web llega por WhatsApp |
| Roles | `Identificacion` 0/1 | enum `rol` (`admin`/`operador`) | roles explícitos |
| Detalle | snapshot (bien) | snapshot (se mantiene) | histórico estable |

Detalle de por qué cada cambio, en [deuda-tecnica-y-riesgos.md](deuda-tecnica-y-riesgos.md).
