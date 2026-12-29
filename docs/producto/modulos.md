# Módulos del sistema

> **Última revisión:** 2026-12-29

Las funcionalidades del MVP (ver [funcionalidades](funcionalidades.md) y [alcance](alcance-mvp.md))
agrupadas en **módulos**, con su(s) pantalla(s) y su(s) entidad(es) de datos. Es el mapa de
construcción: cada módulo se arma con `/feature`. El detalle de cada pantalla vive en
[mapa-de-pantallas](mapa-de-pantallas.md); el modelo de datos, en
[../tecnico/modelo-de-datos](../tecnico/modelo-de-datos.md).

**Pantallas:** públicas **P1–P4**, admin **A1–A10**.
**Entidades en el schema:** las del MVP (`productos`, `pedidos` + `detalles_pedido`, `zonas_envio`,
`usuarios`) y las de la ampliación (`rubros`, `adicionales` + `detalle_adicionales`, `configuracion`,
`empleados`, `fichajes`).

---

## 1. Pública / Storefront
*Cara sin login, mobile-first. No persiste nada: arma el mensaje y abre WhatsApp.*
**Pantallas:** P1–P4 · **Lee:** `productos`, `zonas_envio`

- **1.1 Landing** (P1): presentación, contacto, cómo pedir.
- **1.2 Catálogo / menú** (P2): productos disponibles, precio real, por rubro.
- **1.3 Armado del pedido** (P2/P3): productos + cantidades, total calculado en el cliente.
- **1.4 Checkout** (P4): entrega (envío/retira), zona (si envío), datos de contacto, hora opcional.
- **1.5 Envío por WhatsApp** (P4): deep link `wa.me`, mensaje armado y sanitizado; sin pago online,
  paga al recibir.

## 2. Autenticación y usuarios
*Puerta del admin y quién puede hacer qué.*
**Pantallas:** A1 (+ A2 home) · **Entidad:** `usuarios`

- **2.1 Login** (A1): Auth.js, sesión verificada en el servidor.
- **2.2 Roles**: `admin` y `operador`. **(D2, 21/12)** El **operador** toma y gestiona pedidos
  (alta, edición, estado, **cancelar**) y **ficha**; **no** puede editar productos/precios, zonas,
  usuarios, el aumento por rubro, ver reportes, aplicar **descuentos/recargos** ni **eliminar**
  pedidos. **Todo eso es solo `admin`.** *(Descuentos/recargos: decidido solo admin, 21/12.)*
- **2.3 Contraseñas hasheadas**.
- **2.4 Home / panel de inicio** (A2): accesos a los módulos del admin.
- **2.5 ABM de staff**: usuarios con su rol. *(VO-13; el seed cubre el arranque.)*
- *Fase posterior: rol `cajero` diferenciado de `admin`.*

## 3. Pedidos
*El corazón del admin: el operador gestiona el pedido durante toda su vida.*
**Pantallas:** A3, A4, A5 · **Entidades:** `pedidos` + `detalles_pedido`

- **3.1 Alta** (A3): productos por rubro, cantidades, entrega (envío/retira + zona), datos del
  cliente, notas, origen; total calculado en el servidor.
- **3.2 Listado + búsqueda + filtros** (A4): por fecha, estado y origen.
- **3.3 Detalle** (A5): ítems, totales, contacto, estado, origen; con snapshot de precio.
- **3.4 Edición** (A5): ítems, cantidades, datos, zona/entrega, notas; recalcula total. Solo si no
  está entregado ni cancelado.
- **3.5 Ciclo de estado** (A5/A4): `en_preparacion → listo → entregado`.
- **3.6 Cancelación** (A5): marca `cancelado`, no borra, queda en el histórico.
- **3.7 Eliminación** (A5): borrado real, solo para un error de carga.
- **3.8 Origen**: `whatsapp` / `mostrador` / `telefono`.
- **3.9 Aviso sonoro** (A4) **(D3, 21/12)**: cuando entra un pedido nuevo a la cola suena un aviso —
  el operador no mira la pantalla fija. Patrón estándar de KDS.

## 4. Tickets / Impresión
*Lo que sale a la tickeadora del POS.*
**Pantallas:** dentro de A3 (cerrar) y A5 (reimprimir)

- **4.1 Impresión al cerrar**: 2 tickets — comanda (local) + comprobante (cliente).
- **4.2 Reimpresión** de un pedido ya cargado.
- *Punto técnico abierto: el **cómo** (CSS 80 mm vs agente/puente local). Es implementación, no alcance.*
- *Fase posterior: apertura del cajón de dinero (el diseño lo deja contemplado).*

## 5. Productos
*El catálogo que ve el público y usa el admin para cargar pedidos.*
**Pantallas:** A6, A7, A8 · **Entidad:** `productos`

- **5.1 ABMC de productos** (A6/A7): nombre, rubro, precio, disponibilidad.
- **5.2 Disponibilidad**: un producto no disponible no aparece en el menú público.
- **5.3 Aumento de precio por rubro** (A8): sube un monto a toda una categoría.

## 6. Zonas de envío
*Reemplaza el hack del legacy de modelar el envío como un "producto".*
**Pantalla:** A9 · **Entidad:** `zonas_envio`

- **6.1 ABM de zonas**: nombre + costo. Al tomar un pedido con envío se elige la zona y de ahí sale
  el costo.

## 7. Reportes
*La vista de ventas del dueño.*
**Pantalla:** A10 · **Lee:** `pedidos`

- **7.1 Reporte por rango de fechas** + total vendido, en zona `America/Argentina/Cordoba`.

---

## Transversal (no es un módulo; aplica a todos)

- **Dinero** en centavos (enteros), nunca float.
- **Zona horaria** Córdoba para todo cálculo de fechas.
- **Español rioplatense** en todo texto visible.
- **Público**: mobile-first (360 px), sin escritura en la base. **Admin**: táctil 1366×768,
  validación/sanitización en el servidor.
- **Un solo local**: no multi-tenant, no multisucursal.

---

## Ampliación de alcance — decidida 21/12/2026

Surgió de cruzar los 7 módulos contra apps de pedido/delivery (Pedix, PedidosYa, Fudo) y contra el
schema real. **Erik las aprobó todas el 21/12.** Cada una entra como funcionalidad nueva → se
construye con `/feature` + Gate 1. Los tickets están en [`PRIORIDAD.md`](../../PRIORIDAD.md)
(VO-21…VO-28). **Construidas al 29/12.** Lo de acá es la decisión de producto; cómo quedó cada tabla
está en [modelo-de-datos](../tecnico/modelo-de-datos.md).

### 8. Configuración del local *(módulo + entidad nuevos)*
Una **fila única** `configuracion`: nombre del local, **número de WhatsApp destino** (hoy quedaría
hardcodeado), dirección, mínimo de pedido. Pantalla propia en el admin.
- **Mínimo de pedido (D1, 21/12):** **valor configurable** (lo carga Gabi, no se hardcodea), **global**
  y **aplica solo a envío** (retira no tiene mínimo). Criterio sugerido para fijarlo: ≈ el valor de un
  producto principal, o que cubra que el viaje de reparto valga la pena. *(Falta el monto real: lo pone
  Gabi según precios y costo de envío.)*
- **Cierre manual / feriados (D6, 21/12):** además del horario semanal, un toggle **"cerrado hoy"**
  para cerrar excepcionalmente (feriado, imprevisto) sin tocar el horario. Se comporta como "cerrado"
  en la pública (avisa, no bloquea).

### 9. Horarios de atención *(dentro del módulo 8)*
Horario de apertura por día. **Decisión:** cuando está cerrado, la cara pública **avisa** ("cerrado,
abrimos a las 20 hs") pero **igual deja armar y enviar** el pedido por WhatsApp — no bloquea.
Entidad `horarios_atencion` (día + rango) o un JSON en `configuracion`.

### Rubros como entidad + orden del menú *(módulos 1 y 5)*
`productos.categoria` (texto) pasa a entidad **`rubros`** (`nombre`, `posicion`, `activo`), y
`productos` gana `rubro_id` + `posicion`. Habilita ordenar el menú (flechas ↑/↓ en el admin),
renombrar un rubro de una y que el **aumento por rubro** opere sobre un id, no sobre un string.

### Forma de pago + vuelto, descuentos y recargos *(módulo 3)*
**Decisión de pago:** `efectivo`, `transferencia` y `tarjeta` (posnet al recibir/mostrador). Con
efectivo se guarda **paga con $X → vuelto**. En `pedidos`: `forma_pago` (enum), `paga_con_centavos` (nullable),
`descuento_centavos`, `recargo_centavos` (ajuste manual al cerrar).

### Usuario responsable + estado "en camino" + timestamps *(módulos 2 y 3)*
- `pedidos.usuario_id` → quién tomó el pedido; `cancelado_por` → quién lo canceló.
- Enum de estado suma **`en_camino`** (paso opcional **solo para envíos**; retira lo saltea):
  `en_preparacion → listo → [en_camino] → entregado`.
- Timestamps por transición: `listo_en`, `en_camino_en`, `entregado_en`, `cancelado_en` → para medir
  tiempo de preparación.

### Libreta de clientes *(módulo nuevo, admin)*
Entidad **`clientes`** (`telefono` único, `nombre`, `direccion`). **Decisión:** se **autocaptura
desde cada pedido** por teléfono (sin trabajo extra del operador) y autocompleta en el próximo, para
rearmar/reenviar rápido. ⚠️ Es dato personal más persistente que hoy: se usa **solo para tomar
pedidos** (regla `03-seguridad`, Ley 25.326); nada de marketing sin consultar.

### Adicionales con precio *(módulo 5 / 1)*
**Decisión:** adicionales **sueltos con precio** (ej. "+ cheddar $500", "+ huevo $400") que se tildan
sobre un ítem y suman al subtotal. Entidad `adicionales` (`nombre`, `precio_centavos`, `activo`) +
su enganche a la línea de pedido (con snapshot de nombre y precio). **Variantes/tamaños y grupos de
opciones quedan para una fase posterior.**
- **Alcance (D4, 21/12):** **lista global** — el operador puede tildar cualquier adicional en cualquier
  línea. **No** se asocian a rubro/producto en el MVP. Los referentes (Toast, Square) sí los asocian,
  pero eso es para pedido self-service donde el sistema evita el error del cliente; acá los carga un
  operador entrenado, así que no vale la UI extra. Asociar a rubro queda como mejora posterior.

### Reportes ampliados *(módulo 7)*
Además del total por fecha: **top de productos**, ventas por **rubro / origen / zona**, **ticket
promedio**, cantidad de pedidos y **% cancelados** (= cancelados ÷ total del período).
- **Horas pico (D5, 21/12):** sumar **pedidos por hora / día** (para ver la demanda y la dotación).

---

## 11. Control horario / fichaje de empleados *(módulo nuevo — RRHH)*
*Pedido por los dueños (21/12/2026): los empleados fichan entrada/salida y al cierre de mes sale el
total de horas para la liquidación. Estilo Humand. Es dominio nuevo (RRHH), aparte del sistema de
pedidos, pero comparte el POS y la gente del local.*
**Entidades nuevas:** `empleado`, `fichaje` · **Tickets:** VO-29…VO-31

- **11.1 Empleados** *(entidad `empleado` propia)*: nombre, activo; opcionalmente vinculado a un
  `usuario` del sistema. **Decisión:** fichan **todos** los empleados (cocina, cadetes, mostrador),
  usen o no el sistema de pedidos. ABM en el admin.
- **11.2 Fichaje** *(entidad `fichaje`)*: pantalla en el POS donde el empleado marca **Entrada** o
  **Salida**; se guarda la **marca cruda** (empleado, tipo, momento `timestamptz`). Las jornadas
  (horas trabajadas) se **derivan** de los pares entrada→salida.
  - **Decisión (D7, 21/12):** el empleado ficha **seleccionando su nombre + PIN de 4 dígitos**. El
    PIN evita que uno fiche por otro (lo que ensuciaría las horas que después se liquidan). `empleado`
    guarda el PIN **hasheado** (misma regla que las contraseñas del admin, nunca en texto plano).
  - **MVP:** solo entrada/salida (sin pausas/descansos). El **admin corrige** marcas (olvidos).
- **11.3 Reporte de horas** *(para la liquidación)*: por empleado, **total de horas del mes** +
  detalle por día. **Decisión (D8, 21/12):** Gabi **liquida por el total de horas del mes**, así que
  alcanza el total (sin desglose de extra/nocturnas/feriados). **Exportable a Excel (D9, 21/12):**
  `.xlsx` bien tabulado y detallado (empleado, día, entrada, salida, horas; y el total mensual) para
  pasarle al contador.

---

## Revisión de benchmark (21/12/2026) — decisiones resueltas

Una segunda pasada de benchmark módulo por módulo
([docs/benchmark/revisión por módulos](../benchmark/2026-12-21-revision-por-modulos.md)) dejó 9
precisiones (D1…D9). **Erik las resolvió el 21/12** y ya están volcadas en los módulos de arriba:

| # | Qué | Resolución |
|---|---|---|
| D1 | Mínimo de pedido | Sí, **global, solo envío, configurable** (módulo 8) |
| D2 | Permisos del `operador` | Toma/gestiona pedidos + ficha; resto solo admin (módulo 2.2) |
| D3 | Aviso sonoro de pedido nuevo | Sí (módulo 3.9) |
| D4 | Alcance de adicionales | **Lista global**, sin asociar a rubro en el MVP |
| D5 | Horas pico en reportes | Sí (módulo 7) |
| D6 | Feriados / "cerrado hoy" | Sí, toggle (módulo 8) |
| D7 | PIN en el fichaje | **Sí**, nombre + PIN de 4 dígitos hasheado (módulo 11.2) |
| D8 | Desglose de horas | No: Gabi liquida por **total mensual** (módulo 11.3) |
| D9 | Formato de exportación | **Excel `.xlsx`** tabulado y detallado (módulo 11.3) |
