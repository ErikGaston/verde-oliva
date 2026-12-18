# Registro de decisiones

> **Última revisión:** 2026-12-17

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
- **Alternativas descartadas:** backend Node/Nest aparte (más complejidad sin beneficio para este
  tamaño); **Supabase** (se descartó — el detalle del porqué y los números de pricing están en la
  conversación del 17/12/2026: **falta trasladarlos acá**).

## D3 — Hosting en Railway (app + Postgres), tope de gasto
**17/12/2026 · Decidido**

App Next + Postgres en el **mismo proyecto de Railway**, plan Hobby, con **usage limit ~USD 15-20**
como tope.

- **Por qué:** app y base en un solo lugar, barato para un local chico.
- **Riesgo:** Railway no corta solo al llegar al límite (riesgo N6); dependencia de internet (N10).
- Railway se conecta **después** de la primera versión desplegable; recién ahí un push a `production`
  dispara deploy.
- **Dato pendiente:** números de pricing de Railway con fecha de consulta (regla de datos de terceros).

## D4 — El pedido público entra por WhatsApp (deep link), sin pago online
**17/12/2026 · Decidido**

La web pública arma el pedido y abre **WhatsApp** con el mensaje (deep link `wa.me`, estilo Pedix). La
web **no persiste** el pedido ni cobra online; se paga al recibir. El operador carga en el sistema los
pedidos que llegan.

- **Por qué:** simple, sin fricción de pago, y el local ya opera por WhatsApp. Evita la complejidad y
  el costo de una pasarela y de la API de WhatsApp Business.
- **Consecuencias:** la web pública no guarda datos personales (los manda el cliente por WhatsApp); de
  ahí el campo `origen` del pedido. **A definir:** si el operador transcribe el pedido de WhatsApp al
  sistema (ver [alcance-mvp](../producto/alcance-mvp.md)).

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

- **Punto abierto:** imprimir en térmica **desde el navegador** no es directo; probablemente necesite
  un **puente local** (tipo QZ Tray) o impresión del navegador con CSS 80 mm (riesgos N1/N2).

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
deploy completo en Railway se dispara al mergear `development → production` (una vez que Railway esté
conectado).

- **Por qué:** separar integración de producción, con un disparador de deploy claro.
- Mientras Railway no esté conectado, un push a `production` todavía no despliega.

---

## Decisiones que faltan tomar (A definir)

- Si el operador **carga en el sistema el pedido que llega por WhatsApp** (define estados
  `pendiente/confirmado` y si los pedidos web entran en tickets/reportes).
- **Mecanismo de impresión térmica** desde la web (puente local vs CSS de navegador).
- **Métricas de éxito** del MVP (ver [alcance-mvp](../producto/alcance-mvp.md)).
- Trasladar acá los **números de pricing** (Railway) y el porqué de descartar Supabase (hoy solo en la
  conversación del 17/12/2026).
