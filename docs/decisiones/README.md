# Registro de decisiones

> **Última revisión:** 2026-12-30

El **porqué** de las decisiones de diseño del proyecto, para no rediscutirlas de memoria. Formato
liviano (una decisión por entrada: contexto, qué se decidió, por qué, alternativas descartadas). Si
una decisión se revierte, se marca y se explica — no se borra.

Las reglas de trabajo y el stack también viven en [`../../CLAUDE.md`](../../CLAUDE.md) y
`.claude/rules/`; acá está el **razonamiento** detrás.

---

## D1 — Reescribir el sistema como web (no mantener el WinForms)
**17/12/2026 · Decidido**

El legacy es una app de escritorio WinForms C# + SQL Server (~2020) que corre en una sola máquina.
Se decide **rehacerlo como web** en vez de seguir manteniendo el de escritorio.

- **Por qué:** una web habilita la cara pública (catálogo + pedido por WhatsApp) que el de escritorio
  no podía dar, y centraliza admin + público en una sola app.
- **Costo asumido:** se pierde el funcionamiento **offline** que daba SQL Server local (ver D3 y
  riesgo N10).
- El legacy queda como **referencia de dominio**, no se migra su código.

## D2 — Stack: Next.js (App Router) monolítico, sin backend aparte
**17/12/2026 · Decidido**

Next.js App Router + React + TypeScript estricto + Tailwind + **Drizzle ORM** + **PostgreSQL** +
**Auth.js**. El **backend es la propia capa de Next** (Route Handlers + Server Actions).

- **Por qué:** un solo proyecto para las dos caras, menos piezas que mantener para un equipo chico, y
  el admin no necesita un backend Node/Nest separado.
- **Alternativas descartadas:**
  - **Backend Node/Nest aparte** — más complejidad sin beneficio para este tamaño.
  - **Supabase** — se descartó por **fit, no por precio**: Verde Oliva es una herramienta interna de un
    solo local, no un SaaS multi-tenant, así que lo que aporta Supabase (auth gestionada, RLS
    multi-tenant, realtime) sobra. Postgres plano + Drizzle + Auth.js es más simple, más portable y le
    suma más al perfil de Erik (SQL/backend real) que apoyarse en un BaaS.

## D3 — Hosting en Railway (app + Postgres), tope de gasto
**17/12/2026 · Decidido**

App Next + Postgres en el **mismo proyecto de Railway**, plan Hobby, con **usage limit ~USD 15-20**
como tope.

- **Por qué:** app y base en un solo lugar, barato para un local chico.
- **Riesgo:** Railway no corta solo al llegar al límite (riesgo N6); dependencia de internet (N10).
- Railway se conecta **después** de la primera versión desplegable; recién ahí un push a `production`
  dispara deploy.
- **Pricing (consultado 17/12/2026, docs.railway.com):** plan Hobby **USD 5/mes de suscripción + USD 5
  de uso incluido**; el consumo por encima de ese crédito se factura aparte y **el crédito no se
  acumula**. Railway **no corta solo** al agotarlo: de ahí el usage limit. *(Dato de tercero, con
  fecha; verificar en railway.com/pricing antes de fijar un costo.)*

## D4 — El pedido público entra por WhatsApp (deep link), sin pago online
**17/12/2026 · Decidido**

La web pública arma el pedido y abre **WhatsApp** con el mensaje (deep link `wa.me`, estilo Pedix). La
web **no persiste** el pedido ni cobra online; se paga al recibir. El operador carga en el sistema los
pedidos que llegan.

- **Por qué:** simple, sin fricción de pago, y el local ya opera por WhatsApp. Evita la complejidad y
  el costo de una pasarela y de la API de WhatsApp Business.
- **Consecuencias:** la web pública no guarda datos personales (los manda el cliente por WhatsApp); de
  ahí el campo `origen` del pedido. El operador **transcribe** el pedido de WhatsApp al sistema
  (decidido 18/12/2026; ver [alcance-mvp](../producto/alcance-mvp.md)).

## D5 — Zonas de envío como entidad cargable por el admin
**17/12/2026 · Decidido**

El envío se modela con una entidad **`zona_envio`** (nombre + precio), cargable por el admin. Reemplaza
el hack del legacy, que modelaba el envío como "productos" `ENVIO1`/`ENVIO2`.

- **Por qué:** permite cambiar precios y zonas sin tocar el catálogo de productos. Se arranca con 2–3
  zonas.
- En el pedido con envío se elige la zona y el `costo_envio` sale de su precio (snapshot).

## D6 — Dos tickets al cerrar, sin cajón de dinero por ahora
**17/12/2026 · Decidido**

Al cerrar un pedido en el admin se imprimen **2 copias** (comanda del local + comprobante del cliente),
como hacía el sistema viejo. **No hay cajón de dinero** en el local por ahora, pero el diseño del
ticket/impresión lo deja **contemplado** para sumarlo a futuro.

**Cómo imprime (Erik, 17/12/2026):** los tickets salen **desde el dashboard** hacia la **tickeadora
(impresora térmica) instalada en el POS**. Requisito de puesta en marcha: **instalar la impresora** en
esa máquina. Queda abierto solo el detalle técnico (impresión del navegador con CSS 80 mm vs
agente/puente local para impresión directa) — ver riesgo N1.

## D7 — Modelo de datos rehecho en Postgres (no se copia el SQL viejo)
**17/12/2026 · Decidido**

Las entidades heredadas (Producto, Pedido + DetallePedido, Usuario) se **reimplementan** en Postgres +
Drizzle, no se copian del schema viejo. Ver [modelo-de-datos](../tecnico/modelo-de-datos.md).

- **Por qué / qué NO repetir del legacy:** IDs autogenerados (el legacy tenía PK compuestas y una tabla
  `Usuario` sin PK); **dinero en centavos** (el legacy usaba `int` de pesos enteros); contraseñas
  **hasheadas** (el legacy las guardaba en texto plano); **categoría** como columna (el legacy la
  deducía del prefijo del nombre del producto).

## D8 — Ramas: `development` (trabajo) y `production` (deploy); no hay `main`
**17/12/2026 · Decidido**

Se trabaja en **`development`**; `production` es la rama de producción. **`main` fue borrada.** El
deploy completo en Railway se dispara cuando un cambio llega a `production` (merge o push).

- **Por qué:** separar integración de producción, con un disparador de deploy claro.
- **Railway conectado (23/12/2026):** `production` despliega con auto-deploy y corre el pre-deploy
  (`npm run db:migrate && npm run db:seed`). Lo que llega a `production` se publica.

## D9 — Roles: cliente (sin login), administrador, operador
**17/12/2026 · Decidido**

Tres roles. **Cliente:** quien pide por la web pública; **no se loguea ni es usuario del sistema** (por
ahora), el término es solo para nombrarlo. Con login, dos roles en la tabla `usuarios` (columna `rol`,
enum `admin` | `operador`, **ya en el código** `src/lib/db/schema.ts`):
- **`admin` (administrador):** maneja todo el dashboard — productos, precios, zonas, reportes, usuarios,
  el aumento por rubro, los **descuentos/recargos** y el **borrado** de pedidos.
- **`operador`:** toma y gestiona los pedidos (alta, edición, estado, **cancelar**), imprime tickets y
  **ficha**. Rol por defecto de un usuario nuevo. **No** edita catálogo/precios/zonas/usuarios, no ve
  reportes, no aplica descuentos/recargos y no elimina pedidos.

- **Por qué:** separa a quien configura el sistema (precios, catálogo) de quien solo opera el mostrador,
  como el legacy separaba dos perfiles (`Identificacion` 0/1).
- **Reparto fino de permisos: decidido (D2, 21/12/2026).** El detalle está en
  [modulos.md § 2.2](../producto/modulos.md). Regla: lo que toca plata o configuración es solo admin.

## D10 — El operador carga en el sistema el pedido que llega por WhatsApp
**18/12/2026 · Decidido**

El pedido que entra por WhatsApp (armado en la web o escrito por el cliente) **lo carga el operador en
el admin**, para que se impriman los tickets y cuente en los reportes; no queda solo en el chat.

- **Estado inicial:** entra directo como **`en_preparacion`** (el default del schema). **No** hay paso
  previo "pendiente/confirmado": el operador carga el pedido cuando lo va a hacer. Es lo más simple y
  coincide con el `estado` ya definido en el código; si más adelante hace falta un paso de "recibido
  sin confirmar", se suma al enum (reversible).
- **Por qué:** sin esto, los pedidos de WhatsApp no tendrían ticket ni entrarían en el total vendido.

## D11 — Gestión del pedido: cancelar en vez de eliminar
**18/12/2026 · Decidido**

La pantalla de pedidos no es solo alta: el operador puede **ver/buscar, editar, cambiar el estado**
(`en_preparacion → listo → entregado`), **cancelar** y **reimprimir** un pedido.

- **Cancelar vs. eliminar:** el uso normal para "dar de baja" un pedido es **cancelarlo** (estado
  `cancelado`): sale del flujo activo pero **queda en el histórico** y no descuadra el total vendido. El
  **borrado real** (el `EliminarPedido` del legacy) se reserva para **corregir un error de carga**.
- **Editar** se permite mientras el pedido no esté `entregado` ni `cancelado`; recalcula el total.
- **Por qué:** borrar pedidos viejos falsea los reportes; el estado `cancelado` ya está en el enum del
  schema, así que no cuesta nada hacerlo bien.

## D12 — Facturación electrónica ARCA (CAE) ligada a la venta
**30/12/2026 · A definir** — origen: benchmark del 30/12 (ver [`PRIORIDAD.md`](../../PRIORIDAD.md) Fase 1.d, VO-44)

Todos los POS gastronómicos argentinos relevados (Fudo, Bistrosoft, YoFacturo, bcnsoft) **facturan**
(emiten comprobante con CAE de ARCA/AFIP) ligado a la venta. Verde Oliva **no factura**: es el único
"piso" pesado que le falta frente a esos sistemas.

- **La decisión previa es de negocio, no técnica:** ¿el local **factura**, o trabaja informal / con un
  controlador fiscal aparte? Si no factura, esto **no va**. **Pendiente de confirmar con Erik/Gabi.**
- **Si va, es esfuerzo GRANDE:** integrar el web service de ARCA (WSFE), punto(s) de venta, tipos de
  comprobante (B/C según condición), numeración, contingencia y guardado del CAE. Toca el cierre del
  pedido y el modelo de datos.
- **Fuentes (consultadas 30/12/2026):** fu.do; yo-facturo.com/sistema-para-restaurantes;
  getapp.com/sales-software/a/bcnsoft; capterra.in/software/1109312/Bistrosoft.
- **Estado:** no se arranca sin la definición de negocio.

## D13 — Estados del pedido + aviso al cliente por WhatsApp
**30/12/2026 · A definir** — origen: benchmark del 30/12 (ver [`PRIORIDAD.md`](../../PRIORIDAD.md) Fase 1.d, VO-45)

Las mejores apps de pedido (Whapido/ex-Pedix, PedidosYa) avisan al cliente el **estado** de su pedido
(recibido → en preparación → listo / en camino → entregado). En el modelo `wa.me` de VO el pedido
"desaparece" una vez enviado: el cliente no sabe si lo vieron ni cuándo llega. Es la **apuesta
diferencial** del benchmark, pero choca con dos definiciones:

- **Privacidad / arquitectura (D4):** hoy **la web pública no guarda nada** (minimización de datos
  personales). Un seguimiento para el cliente obliga a persistir el pedido con una identidad consultable
  o a ligarlo al que carga el operador. Hay que decidir si se relaja D4 y cómo (p. ej. una página de
  estado por ID de pedido que el operador actualiza a mano desde el admin, sin exponer datos de otros).
- **Aviso automático = costo:** mandar el aviso por WhatsApp **automáticamente** necesita la **API de
  WhatsApp Business** (costo y setup), lo que D4 justamente evitó. Alternativa barata: el operador
  manda el aviso a mano, o solo hay página de estado sin push.
- **Esfuerzo GRANDE** en cualquier variante con persistencia.
- **Fuentes (consultadas 30/12/2026):** whapido.app; apps.apple.com/.../pedidosya; mercadopago.com.ar
  /developers/.../mp-delivery; investigación UX de baymard.com/industries/food-delivery-and-takeout-ux.
- **Estado:** no se arranca sin decidir (a) si se relaja la regla de no guardar datos del público y
  cómo, y (b) aviso automático (API, con costo) vs a mano / solo página de estado.

---

## Decisiones que faltan tomar (A definir)

- **Detalle técnico de la impresión** (CSS de navegador vs agente/puente local) — la dirección ya está
  decidida (D6).
- **D12 — ¿el local factura?** (facturación ARCA, VO-44). Decisión de negocio previa a cualquier código.
- **D13 — seguimiento del pedido al cliente** (VO-45): si se relaja la regla de no guardar datos del
  público y cómo, y si el aviso va por API de WhatsApp (con costo) o a mano / solo página de estado.
